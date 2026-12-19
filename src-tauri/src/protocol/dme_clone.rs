//! MS45.0 3-Chip BDM Clone Vault, Pre-Clone Compatibility Gate, and
//! EWS3–DME Rolling-Code Alignment (Milestone 9 — offline & simulator ready;
//! live-car EWS3 routine ID gated behind bench verification).
//!
//! Siemens MS45.0 stores its firmware and immobilizer identity across three
//! chips on the Motorola MPC555 board:
//! 1. **MPC555 internal flash (`448 KiB` = `458,752` B)**: bootloader & core program.
//! 2. **Am29BL802C external flash (`1024 KiB` = `1,048,576` B)**: remaining program,
//!    calibration tables (`0x40000..`), VIN, AIF, and ISN.
//! 3. **Serial EEPROM (`1 KiB` = `1,024` B)**: adaptations & coding state.
//!
//! Note: Physical BDM JTAG read/write of the MPC555 internal flash and serial
//! EEPROM requires a BDM hardware probe (e.g., KTAG or BDM100 + Siemens BDM141
//! pogo-pin adapter). Once dumped, this module verifies, hashes, compares, and
//! manifests the 3-chip clone bundle, and provides the safety-gated KWP2000
//! EWS3–DME rolling-code alignment routine for swapping between `OEM STOCK`
//! and `TEST CLONE` DMEs without needing INPA.

use serde::{Deserialize, Serialize};
use std::path::Path;

use crate::transport::Transport;

use super::backup::sha256_hex;
use super::ms45_bin::{inspect_ms45_binary, Ms45BinFormat, Ms45BinInfo, FULL_FLASH_SIZE};
use super::{check_flash_voltage, service};

pub const MS45_MPC555_MICRO_BYTES: usize = 458_752; // 448 KiB
pub const MS45_EXT_FLASH_BYTES: usize = FULL_FLASH_SIZE; // 1024 KiB
pub const MS45_EEPROM_BYTES: usize = 1_024; // 1 KiB
pub const EWS3_SYNC_CONFIRMATION_PHRASE: &str = "SYNC EWS3 ROLLING CODE";
pub const EWS3_MIN_BATTERY_VOLTS: f64 = 12.0;
pub const EWS3_DEFAULT_ROUTINE_ID: u16 = 0x0300;
const BLOCK_64K: usize = 65_536;

/// Verification audit for a single chip image in an MS45.0 3-chip BDM bundle.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CloneChipAudit {
    pub role: String,
    pub path: String,
    pub size_bytes: usize,
    pub expected_bytes: usize,
    pub size_ok: bool,
    pub sha256: String,
    pub bin_info: Option<Ms45BinInfo>,
    pub warnings: Vec<String>,
}

/// Manifest summarizing a verified MS45.0 3-chip BDM clone bundle.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CloneBundleManifest {
    pub schema_version: u32,
    pub label: String,
    pub vin_hint: Option<String>,
    pub variant: String,
    pub osid: Option<String>,
    pub siemens_id: Option<String>,
    pub mpc_micro: Option<CloneChipAudit>,
    pub ext_flash: CloneChipAudit,
    pub eeprom: Option<CloneChipAudit>,
    pub complete_3_chip: bool,
    pub ready_for_vault: bool,
    pub blockers: Vec<String>,
    pub warnings: Vec<String>,
    pub saved_manifest_path: Option<String>,
}

/// Pre-clone compatibility check between an `OEM STOCK` and `DONOR` MS45 pair.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CloneCompatibilityReport {
    pub compatible: bool,
    pub already_identical: bool,
    pub oem_ext_flash: CloneChipAudit,
    pub donor_ext_flash: CloneChipAudit,
    pub oem_mpc_sha256: Option<String>,
    pub donor_mpc_sha256: Option<String>,
    pub oem_eeprom_sha256: Option<String>,
    pub donor_eeprom_sha256: Option<String>,
    pub ext_flash_diff_bytes: usize,
    pub differing_64k_blocks: Vec<String>,
    pub blockers: Vec<String>,
    pub warnings: Vec<String>,
}

/// Single step outcome recorded during EWS3–DME rolling-code alignment.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct EwsSyncStep {
    pub name: String,
    pub ok: bool,
    pub detail: String,
}

/// Structured result of an EWS3–DME rolling-code alignment (dry-run or live/sim).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct EwsSyncReport {
    pub dry_run: bool,
    pub succeeded: bool,
    pub target_addr: u8,
    pub routine_id: u16,
    pub routine_hex: String,
    pub battery_volts: Option<f64>,
    pub engine_rpm: Option<u16>,
    pub planned_frames: Vec<String>,
    pub steps: Vec<EwsSyncStep>,
    pub post_sync_instructions: Vec<String>,
    pub error: Option<String>,
}

fn audit_chip_bytes(role: &str, path: &str, bytes: &[u8], expected_bytes: usize, inspect_bin: bool) -> CloneChipAudit {
    let size_bytes = bytes.len();
    let size_ok = size_bytes == expected_bytes;
    let sha256 = sha256_hex(bytes);
    let mut warnings = Vec::new();
    if !size_ok {
        warnings.push(format!(
            "{role} size is {size_bytes} bytes (expected {expected_bytes} bytes)."
        ));
    }
    let bin_info = if inspect_bin {
        let info = inspect_ms45_binary(bytes);
        if info.was_byte_swapped {
            warnings.push(
                "16-bit BDM byte-swap detected on external flash — verify programmer endianness before writing."
                    .to_string(),
            );
        }
        Some(info)
    } else {
        None
    };

    CloneChipAudit {
        role: role.to_string(),
        path: path.to_string(),
        size_bytes,
        expected_bytes,
        size_ok,
        sha256,
        bin_info,
        warnings,
    }
}

/// Inspect and manifest an MS45.0 3-chip BDM dump bundle from in-memory bytes.
pub fn verify_clone_bundle_bytes(
    label: &str,
    vin_hint: Option<String>,
    ext_flash_path: &str,
    ext_flash_bytes: &[u8],
    mpc_opt: Option<(&str, &[u8])>,
    eeprom_opt: Option<(&str, &[u8])>,
) -> CloneBundleManifest {
    let ext_flash = audit_chip_bytes(
        "Am29BL802C External Flash",
        ext_flash_path,
        ext_flash_bytes,
        MS45_EXT_FLASH_BYTES,
        true,
    );
    let mpc_micro = mpc_opt.map(|(p, b)| {
        audit_chip_bytes("MPC555 Internal Flash", p, b, MS45_MPC555_MICRO_BYTES, false)
    });
    let eeprom = eeprom_opt.map(|(p, b)| {
        audit_chip_bytes("Serial EEPROM", p, b, MS45_EEPROM_BYTES, false)
    });

    let mut blockers = Vec::new();
    let mut warnings = Vec::new();

    warnings.extend(ext_flash.warnings.iter().cloned());
    if let Some(ref m) = mpc_micro {
        warnings.extend(m.warnings.iter().cloned());
        if !m.size_ok {
            blockers.push(format!(
                "MPC555 internal flash must be exactly {} bytes (448 KiB), got {}.",
                MS45_MPC555_MICRO_BYTES, m.size_bytes
            ));
        }
    } else {
        warnings.push(
            "MPC555 internal flash (448 KiB) not provided — partial vault only (full BDM clone requires all 3 chips)."
                .to_string(),
        );
    }

    if let Some(ref e) = eeprom {
        warnings.extend(e.warnings.iter().cloned());
        if e.size_bytes == 0 {
            blockers.push("Serial EEPROM dump is empty (0 bytes).".to_string());
        }
    } else {
        warnings.push(
            "Serial EEPROM (1 KiB) not provided — full BDM clone requires Micro + External Flash + EEPROM."
                .to_string(),
        );
    }

    if !ext_flash.size_ok {
        blockers.push(format!(
            "External flash must be a full 1024 KiB ({}) BDM/full read for cloning, got {} bytes.",
            MS45_EXT_FLASH_BYTES, ext_flash.size_bytes
        ));
    }

    let (variant, osid, siemens_id) = match &ext_flash.bin_info {
        Some(info) => {
            if info.format != Ms45BinFormat::Full1024k {
                blockers.push(format!(
                    "External flash layout is '{}' — full 1024 KB read is required for cloning.",
                    info.format_label
                ));
            }
            (info.variant.clone(), info.osid.clone(), info.siemens_id.clone())
        }
        None => ("Unknown".to_string(), None, None),
    };

    let complete_3_chip = mpc_micro.is_some() && eeprom.is_some() && ext_flash.size_ok;
    let ready_for_vault = blockers.is_empty();

    CloneBundleManifest {
        schema_version: 1,
        label: if label.trim().is_empty() {
            "OEM STOCK".to_string()
        } else {
            label.trim().to_string()
        },
        vin_hint: vin_hint.filter(|v| !v.trim().is_empty()),
        variant,
        osid,
        siemens_id,
        mpc_micro,
        ext_flash,
        eeprom,
        complete_3_chip,
        ready_for_vault,
        blockers,
        warnings,
        saved_manifest_path: None,
    }
}

/// Inspect an MS45.0 3-chip BDM bundle from disk paths and optionally write a
/// JSON manifest next to the vault files.
pub fn verify_clone_bundle_files(
    label: &str,
    vin_hint: Option<String>,
    ext_flash_path: &str,
    mpc_path: Option<&str>,
    eeprom_path: Option<&str>,
    save_manifest_path: Option<&str>,
) -> Result<CloneBundleManifest, String> {
    let ext_bytes = std::fs::read(ext_flash_path)
        .map_err(|e| format!("Failed to read external flash '{ext_flash_path}': {e}"))?;
    let mpc_data = match mpc_path.map(str::trim).filter(|s| !s.is_empty()) {
        Some(p) => {
            let b = std::fs::read(p)
                .map_err(|e| format!("Failed to read MPC555 micro '{p}': {e}"))?;
            Some((p.to_string(), b))
        }
        None => None,
    };
    let eeprom_data = match eeprom_path.map(str::trim).filter(|s| !s.is_empty()) {
        Some(p) => {
            let b = std::fs::read(p)
                .map_err(|e| format!("Failed to read serial EEPROM '{p}': {e}"))?;
            Some((p.to_string(), b))
        }
        None => None,
    };

    let mut manifest = verify_clone_bundle_bytes(
        label,
        vin_hint,
        ext_flash_path,
        &ext_bytes,
        mpc_data.as_ref().map(|(p, b)| (p.as_str(), b.as_slice())),
        eeprom_data.as_ref().map(|(p, b)| (p.as_str(), b.as_slice())),
    );

    if let Some(out_p) = save_manifest_path.map(str::trim).filter(|s| !s.is_empty()) {
        if let Some(parent) = Path::new(out_p).parent() {
            if !parent.as_os_str().is_empty() {
                std::fs::create_dir_all(parent).map_err(|e| {
                    format!("Failed to create manifest dir '{}': {e}", parent.display())
                })?;
            }
        }
        manifest.saved_manifest_path = Some(out_p.to_string());
        let json = serde_json::to_string_pretty(&manifest)
            .map_err(|e| format!("Failed to serialize clone manifest: {e}"))?;
        std::fs::write(out_p, json)
            .map_err(|e| format!("Failed to write clone manifest '{out_p}': {e}"))?;
    }

    Ok(manifest)
}

fn is_ms45_0(variant: &str) -> bool {
    variant.to_ascii_uppercase().contains("MS45.0")
}

fn is_ms45_1(variant: &str) -> bool {
    variant.to_ascii_uppercase().contains("MS45.1")
}

/// Pre-clone hardware & binary compatibility gate between an OEM STOCK dump
/// and a DONOR DME dump.
pub fn compare_oem_vs_donor_bytes(
    oem_ext_path: &str,
    oem_ext: &[u8],
    donor_ext_path: &str,
    donor_ext: &[u8],
    oem_mpc: Option<&[u8]>,
    donor_mpc: Option<&[u8]>,
    oem_eeprom: Option<&[u8]>,
    donor_eeprom: Option<&[u8]>,
) -> CloneCompatibilityReport {
    let oem_audit = audit_chip_bytes("OEM External Flash", oem_ext_path, oem_ext, MS45_EXT_FLASH_BYTES, true);
    let donor_audit = audit_chip_bytes("Donor External Flash", donor_ext_path, donor_ext, MS45_EXT_FLASH_BYTES, true);

    let mut blockers = Vec::new();
    let mut warnings = Vec::new();

    if !oem_audit.size_ok {
        blockers.push(format!(
            "OEM external flash is {} bytes (must be 1,048,576 bytes / 1024 KiB).",
            oem_audit.size_bytes
        ));
    }
    if !donor_audit.size_ok {
        blockers.push(format!(
            "Donor external flash is {} bytes (must be 1,048,576 bytes / 1024 KiB).",
            donor_audit.size_bytes
        ));
    }

    if let (Some(o_info), Some(d_info)) = (&oem_audit.bin_info, &donor_audit.bin_info) {
        if (is_ms45_0(&o_info.variant) && is_ms45_1(&d_info.variant))
            || (is_ms45_1(&o_info.variant) && is_ms45_0(&d_info.variant))
        {
            blockers.push(format!(
                "Hardware mismatch: OEM is '{}' but Donor is '{}'. MS45.0 (narrowband + Z4 SPORT circuit) and MS45.1 (wideband) are NOT drop-in interchangeable.",
                o_info.variant, d_info.variant
            ));
        }
        if o_info.was_byte_swapped != d_info.was_byte_swapped {
            blockers.push(
                "16-bit BDM byte-swap mismatch: one image is byte-swapped and the other is not. Normalize both before cloning."
                    .to_string(),
            );
        }
        if o_info.osid != d_info.osid {
            warnings.push(format!(
                "Different factory OSIDs (OEM {:?} vs Donor {:?}) — normal for a donor from another year/chassis; full 3-chip BDM write will align them.",
                o_info.osid, d_info.osid
            ));
        }
    }

    if let (Some(om), Some(dm)) = (oem_mpc, donor_mpc) {
        if om.len() != MS45_MPC555_MICRO_BYTES || dm.len() != MS45_MPC555_MICRO_BYTES {
            blockers.push(format!(
                "MPC555 internal flash size mismatch (OEM {} B, Donor {} B; expected {} B).",
                om.len(),
                dm.len(),
                MS45_MPC555_MICRO_BYTES
            ));
        }
    }
    if let (Some(oe), Some(de)) = (oem_eeprom, donor_eeprom) {
        if oe.len() != de.len() {
            warnings.push(format!(
                "Serial EEPROM dump sizes differ (OEM {} B vs Donor {} B) — confirm both were read with the same BDM profile.",
                oe.len(),
                de.len()
            ));
        }
    }

    let min_len = oem_ext.len().min(donor_ext.len());
    let mut ext_flash_diff_bytes = oem_ext.len().abs_diff(donor_ext.len());
    let mut differing_64k_blocks = Vec::new();
    let num_blocks = min_len.div_ceil(BLOCK_64K);
    for blk in 0..num_blocks {
        let start = blk * BLOCK_64K;
        let end = (start + BLOCK_64K).min(min_len);
        let mut blk_diffs = 0usize;
        for i in start..end {
            if oem_ext[i] != donor_ext[i] {
                blk_diffs += 1;
            }
        }
        if blk_diffs > 0 {
            ext_flash_diff_bytes += blk_diffs;
            differing_64k_blocks.push(format!("0x{:06X}..0x{:06X} ({} B)", start, end, blk_diffs));
        }
    }

    let oem_mpc_sha256 = oem_mpc.map(sha256_hex);
    let donor_mpc_sha256 = donor_mpc.map(sha256_hex);
    let oem_eeprom_sha256 = oem_eeprom.map(sha256_hex);
    let donor_eeprom_sha256 = donor_eeprom.map(sha256_hex);

    let mpc_same = match (&oem_mpc_sha256, &donor_mpc_sha256) {
        (Some(a), Some(b)) => a == b,
        (None, None) => true,
        _ => false,
    };
    let eeprom_same = match (&oem_eeprom_sha256, &donor_eeprom_sha256) {
        (Some(a), Some(b)) => a == b,
        (None, None) => true,
        _ => false,
    };
    let already_identical = ext_flash_diff_bytes == 0 && mpc_same && eeprom_same;

    CloneCompatibilityReport {
        compatible: blockers.is_empty(),
        already_identical,
        oem_ext_flash: oem_audit,
        donor_ext_flash: donor_audit,
        oem_mpc_sha256,
        donor_mpc_sha256,
        oem_eeprom_sha256,
        donor_eeprom_sha256,
        ext_flash_diff_bytes,
        differing_64k_blocks,
        blockers,
        warnings,
    }
}

/// Read OEM + Donor files from disk and run the compatibility gate.
pub fn compare_oem_vs_donor_files(
    oem_ext_path: &str,
    donor_ext_path: &str,
    oem_mpc_path: Option<&str>,
    donor_mpc_path: Option<&str>,
    oem_eeprom_path: Option<&str>,
    donor_eeprom_path: Option<&str>,
) -> Result<CloneCompatibilityReport, String> {
    let oem_ext = std::fs::read(oem_ext_path)
        .map_err(|e| format!("Failed to read OEM external flash '{oem_ext_path}': {e}"))?;
    let donor_ext = std::fs::read(donor_ext_path)
        .map_err(|e| format!("Failed to read Donor external flash '{donor_ext_path}': {e}"))?;

    let read_opt = |p: Option<&str>, label: &str| -> Result<Option<Vec<u8>>, String> {
        match p.map(str::trim).filter(|s| !s.is_empty()) {
            Some(path) => std::fs::read(path)
                .map(Some)
                .map_err(|e| format!("Failed to read {label} '{path}': {e}")),
            None => Ok(None),
        }
    };

    let oem_mpc = read_opt(oem_mpc_path, "OEM MPC555 micro")?;
    let donor_mpc = read_opt(donor_mpc_path, "Donor MPC555 micro")?;
    let oem_eeprom = read_opt(oem_eeprom_path, "OEM serial EEPROM")?;
    let donor_eeprom = read_opt(donor_eeprom_path, "Donor serial EEPROM")?;

    Ok(compare_oem_vs_donor_bytes(
        oem_ext_path,
        &oem_ext,
        donor_ext_path,
        &donor_ext,
        oem_mpc.as_deref(),
        donor_mpc.as_deref(),
        oem_eeprom.as_deref(),
        donor_eeprom.as_deref(),
    ))
}

fn read_engine_rpm(t: &mut dyn Transport, target: u8) -> Result<u16, String> {
    let resp = service(t, target, &[0x01, 0x0C])
        .map_err(|e| format!("Failed to read engine RPM (Mode 01 PID 0C): {e}"))?;
    if resp.len() >= 4 && resp[0] == 0x41 && resp[1] == 0x0C {
        let raw = u16::from_be_bytes([resp[2], resp[3]]);
        Ok(raw / 4)
    } else {
        Err(format!("Unexpected RPM response: {:02X?}", resp))
    }
}

/// Safety-gated EWS3–DME rolling-code alignment (`RoutineControl 0x31`).
///
/// Always checks:
/// 1. Battery voltage >= 12.0 V
/// 2. Engine OFF (RPM == 0)
/// 3. Exact confirmation phrase (`"SYNC EWS3 ROLLING CODE"`) when `dry_run == false`
pub fn align_ews3_dme_rolling_code(
    t: &mut dyn Transport,
    target_addr: u8,
    routine_id: u16,
    confirmation_phrase: &str,
    dry_run: bool,
) -> EwsSyncReport {
    let hi = (routine_id >> 8) as u8;
    let lo = (routine_id & 0xFF) as u8;
    let routine_hex = format!("0x{:04X}", routine_id);
    let planned_frames = vec![
        format!("Target 0x{:02X} -> 10 86 (KWP Extended Diagnostic Session)", target_addr),
        format!(
            "Target 0x{:02X} -> 31 01 {:02X} {:02X} (Start EWS3–DME Rolling-Code Alignment)",
            target_addr, hi, lo
        ),
    ];
    let post_sync_instructions = vec![
        "Turn ignition OFF and remove the key for at least 10 seconds so EWS3 & DME commit the new rolling code.".to_string(),
        "Turn ignition back ON, wait 2 seconds, and start the engine.".to_string(),
        "If swapping back to your OEM STOCK DME later, repeat this 30-second EWS3 sync once.".to_string(),
    ];

    let mut steps = Vec::new();
    let mut battery_volts = None;
    let mut engine_rpm = None;

    // 1. Battery voltage gate
    match check_flash_voltage(t, target_addr, EWS3_MIN_BATTERY_VOLTS) {
        Ok(v) => {
            battery_volts = Some(v);
            steps.push(EwsSyncStep {
                name: "Battery Voltage Gate".to_string(),
                ok: true,
                detail: format!("{v:.2} V (>= {:.1} V required)", EWS3_MIN_BATTERY_VOLTS),
            });
        }
        Err(e) => {
            steps.push(EwsSyncStep {
                name: "Battery Voltage Gate".to_string(),
                ok: false,
                detail: e.to_string(),
            });
            return EwsSyncReport {
                dry_run,
                succeeded: false,
                target_addr,
                routine_id,
                routine_hex,
                battery_volts,
                engine_rpm,
                planned_frames,
                steps,
                post_sync_instructions,
                error: Some(e.to_string()),
            };
        }
    }

    // 2. Engine OFF (RPM == 0) gate
    match read_engine_rpm(t, target_addr) {
        Ok(rpm) => {
            engine_rpm = Some(rpm);
            if rpm > 0 {
                let msg = format!("Engine is running ({rpm} RPM). Shut off engine (key ON, engine OFF) before EWS3 sync.");
                steps.push(EwsSyncStep {
                    name: "Engine OFF Gate".to_string(),
                    ok: false,
                    detail: msg.clone(),
                });
                return EwsSyncReport {
                    dry_run,
                    succeeded: false,
                    target_addr,
                    routine_id,
                    routine_hex,
                    battery_volts,
                    engine_rpm,
                    planned_frames,
                    steps,
                    post_sync_instructions,
                    error: Some(msg),
                };
            }
            steps.push(EwsSyncStep {
                name: "Engine OFF Gate".to_string(),
                ok: true,
                detail: "0 RPM (Key ON, Engine OFF confirmed)".to_string(),
            });
        }
        Err(e) => {
            steps.push(EwsSyncStep {
                name: "Engine OFF Gate".to_string(),
                ok: false,
                detail: e.clone(),
            });
            return EwsSyncReport {
                dry_run,
                succeeded: false,
                target_addr,
                routine_id,
                routine_hex,
                battery_volts,
                engine_rpm,
                planned_frames,
                steps,
                post_sync_instructions,
                error: Some(e),
            };
        }
    }

    if dry_run {
        steps.push(EwsSyncStep {
            name: "Dry-Run Complete".to_string(),
            ok: true,
            detail: format!(
                "All safety gates passed. Zero write/routine frames were sent (planned routine {}).",
                routine_hex
            ),
        });
        return EwsSyncReport {
            dry_run: true,
            succeeded: true,
            target_addr,
            routine_id,
            routine_hex,
            battery_volts,
            engine_rpm,
            planned_frames,
            steps,
            post_sync_instructions,
            error: None,
        };
    }

    // 3. Explicit confirmation phrase gate
    if confirmation_phrase.trim() != EWS3_SYNC_CONFIRMATION_PHRASE {
        let msg = format!(
            "Confirmation phrase mismatch. Type exactly '{}' to execute EWS3 rolling-code sync.",
            EWS3_SYNC_CONFIRMATION_PHRASE
        );
        steps.push(EwsSyncStep {
            name: "Confirmation Phrase Gate".to_string(),
            ok: false,
            detail: msg.clone(),
        });
        return EwsSyncReport {
            dry_run: false,
            succeeded: false,
            target_addr,
            routine_id,
            routine_hex,
            battery_volts,
            engine_rpm,
            planned_frames,
            steps,
            post_sync_instructions,
            error: Some(msg),
        };
    }
    steps.push(EwsSyncStep {
        name: "Confirmation Phrase Gate".to_string(),
        ok: true,
        detail: "Confirmation phrase verified".to_string(),
    });

    // 4. Enter KWP Extended Diagnostic Session (10 86, fallback 10 03)
    let session_ok = match service(t, target_addr, &[0x10, 0x86]) {
        Ok(r) if r.first() == Some(&0x50) => Ok(format!("KWP Extended Session active ({:02X?})", r)),
        _ => match service(t, target_addr, &[0x10, 0x03]) {
            Ok(r) if r.first() == Some(&0x50) => Ok(format!("UDS Extended Session active ({:02X?})", r)),
            Ok(r) => Err(format!("Extended session rejected: {:02X?}", r)),
            Err(e) => Err(format!("Extended session transport error: {e}")),
        },
    };
    match session_ok {
        Ok(detail) => steps.push(EwsSyncStep {
            name: "Diagnostic Session".to_string(),
            ok: true,
            detail,
        }),
        Err(msg) => {
            steps.push(EwsSyncStep {
                name: "Diagnostic Session".to_string(),
                ok: false,
                detail: msg.clone(),
            });
            return EwsSyncReport {
                dry_run: false,
                succeeded: false,
                target_addr,
                routine_id,
                routine_hex,
                battery_volts,
                engine_rpm,
                planned_frames,
                steps,
                post_sync_instructions,
                error: Some(msg),
            };
        }
    }

    // 5. Execute RoutineControl (31 01 <hi> <lo>)
    match service(t, target_addr, &[0x31, 0x01, hi, lo]) {
        Ok(r) if r.first() == Some(&0x71) => {
            steps.push(EwsSyncStep {
                name: "EWS3 Rolling-Code Sync Routine".to_string(),
                ok: true,
                detail: format!("Positive response {:02X?} for routine {}", r, routine_hex),
            });
            EwsSyncReport {
                dry_run: false,
                succeeded: true,
                target_addr,
                routine_id,
                routine_hex,
                battery_volts,
                engine_rpm,
                planned_frames,
                steps,
                post_sync_instructions,
                error: None,
            }
        }
        Ok(r) => {
            let msg = format!("Routine {} rejected by DME: {:02X?}", routine_hex, r);
            steps.push(EwsSyncStep {
                name: "EWS3 Rolling-Code Sync Routine".to_string(),
                ok: false,
                detail: msg.clone(),
            });
            EwsSyncReport {
                dry_run: false,
                succeeded: false,
                target_addr,
                routine_id,
                routine_hex,
                battery_volts,
                engine_rpm,
                planned_frames,
                steps,
                post_sync_instructions,
                error: Some(msg),
            }
        }
        Err(e) => {
            let msg = format!("Routine {} transport error: {e}", routine_hex);
            steps.push(EwsSyncStep {
                name: "EWS3 Rolling-Code Sync Routine".to_string(),
                ok: false,
                detail: msg.clone(),
            });
            EwsSyncReport {
                dry_run: false,
                succeeded: false,
                target_addr,
                routine_id,
                routine_hex,
                battery_volts,
                engine_rpm,
                planned_frames,
                steps,
                post_sync_instructions,
                error: Some(msg),
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::protocol::ms45_sim::Ms45SimTransport;

    fn make_ms45_full_bin(osid: &[u8], tag: &[u8], patch_offset: usize, patch_val: u8) -> Vec<u8> {
        let mut buf = vec![0xFFu8; MS45_EXT_FLASH_BYTES];
        buf[0x40000..0x40000 + osid.len()].copy_from_slice(osid);
        buf[0x40020..0x40020 + tag.len()].copy_from_slice(tag);
        buf[patch_offset] = patch_val;
        buf
    }

    #[test]
    fn verify_complete_3_chip_ms45_0_bundle_is_ready() {
        let ext = make_ms45_full_bin(b"4560BN00", b"MS45.0", 0x100, 0xAA);
        let mpc = vec![0x11u8; MS45_MPC555_MICRO_BYTES];
        let eep = vec![0x22u8; MS45_EEPROM_BYTES];

        let m = verify_clone_bundle_bytes(
            "OEM STOCK",
            Some("4USBT33525LU00001".to_string()),
            "oem_ext.bin",
            &ext,
            Some(("oem_mpc.bin", &mpc)),
            Some(("oem_eep.bin", &eep)),
        );
        assert!(m.ready_for_vault);
        assert!(m.complete_3_chip);
        assert!(m.blockers.is_empty());
        assert_eq!(m.osid.as_deref(), Some("4560BN00"));
        assert!(m.variant.contains("MS45.0"));
        assert_eq!(m.ext_flash.sha256.len(), 64);
    }

    #[test]
    fn verify_bundle_rejects_partial_128k_for_cloning() {
        let partial = vec![0xFFu8; 131_072];
        let m = verify_clone_bundle_bytes("BAD", None, "partial.bin", &partial, None, None);
        assert!(!m.ready_for_vault);
        assert!(!m.complete_3_chip);
        assert!(!m.blockers.is_empty());
    }

    #[test]
    fn compare_ms45_0_oem_and_donor_is_compatible_and_tracks_diff_blocks() {
        let oem = make_ms45_full_bin(b"4560BN00", b"MS45.0", 0x0100, 0x11);
        let donor = make_ms45_full_bin(b"4560BO00", b"MS45.0", 0x0100, 0x99);
        let rep = compare_oem_vs_donor_bytes(
            "oem.bin", &oem, "donor.bin", &donor, None, None, None, None,
        );
        assert!(rep.compatible);
        assert!(!rep.already_identical);
        assert!(rep.ext_flash_diff_bytes >= 2);
        assert!(rep.differing_64k_blocks.len() >= 2);
        assert!(rep.warnings.iter().any(|w| w.contains("Different factory OSIDs")));
    }

    #[test]
    fn compare_blocks_ms45_0_vs_ms45_1_hardware_mismatch() {
        let oem = make_ms45_full_bin(b"4560BN00", b"MS45.0", 0x0100, 0x11);
        let donor = make_ms45_full_bin(b"4570BN00", b"MS45.1", 0x0100, 0x22);
        let rep = compare_oem_vs_donor_bytes(
            "oem.bin", &oem, "donor.bin", &donor, None, None, None, None,
        );
        assert!(!rep.compatible);
        assert!(rep.blockers.iter().any(|b| b.contains("Hardware mismatch")));
    }

    #[test]
    fn compare_detects_already_identical_clone() {
        let oem = make_ms45_full_bin(b"4560BN00", b"MS45.0", 0x0100, 0x42);
        let mpc = vec![0x33u8; MS45_MPC555_MICRO_BYTES];
        let eep = vec![0x44u8; MS45_EEPROM_BYTES];
        let rep = compare_oem_vs_donor_bytes(
            "oem.bin", &oem, "clone.bin", &oem, Some(&mpc), Some(&mpc), Some(&eep), Some(&eep),
        );
        assert!(rep.compatible);
        assert!(rep.already_identical);
        assert_eq!(rep.ext_flash_diff_bytes, 0);
    }

    #[test]
    fn ews3_sync_dry_run_passes_on_ms45_sim() {
        let mut sim = Ms45SimTransport::z4_25i_ms450();
        sim.rpm = 0;
        sim.voltage_mv = 12_800;
        let rep = align_ews3_dme_rolling_code(&mut sim, 0x12, EWS3_DEFAULT_ROUTINE_ID, "", true);
        assert!(rep.dry_run);
        assert!(rep.succeeded, "dry-run failed: {:?}", rep.error);
        assert_eq!(rep.engine_rpm, Some(0));
        assert!(rep.battery_volts.unwrap() >= 12.0);
    }

    #[test]
    fn ews3_sync_blocks_when_engine_running() {
        let mut sim = Ms45SimTransport::z4_25i_ms450();
        sim.rpm = 780;
        sim.voltage_mv = 13_800;
        let rep = align_ews3_dme_rolling_code(
            &mut sim,
            0x12,
            EWS3_DEFAULT_ROUTINE_ID,
            EWS3_SYNC_CONFIRMATION_PHRASE,
            false,
        );
        assert!(!rep.succeeded);
        assert!(rep.error.unwrap().contains("Engine is running"));
    }

    #[test]
    fn ews3_sync_blocks_on_low_battery_voltage() {
        let mut sim = Ms45SimTransport::z4_25i_ms450();
        sim.rpm = 0;
        sim.voltage_mv = 11_200;
        let rep = align_ews3_dme_rolling_code(
            &mut sim,
            0x12,
            EWS3_DEFAULT_ROUTINE_ID,
            EWS3_SYNC_CONFIRMATION_PHRASE,
            false,
        );
        assert!(!rep.succeeded);
        assert!(rep.error.unwrap().contains("Battery voltage too low"));
    }

    #[test]
    fn ews3_sync_blocks_without_exact_confirmation_phrase() {
        let mut sim = Ms45SimTransport::z4_25i_ms450();
        sim.rpm = 0;
        sim.voltage_mv = 12_800;
        let rep = align_ews3_dme_rolling_code(&mut sim, 0x12, EWS3_DEFAULT_ROUTINE_ID, "yes", false);
        assert!(!rep.succeeded);
        assert!(rep.error.unwrap().contains("Confirmation phrase mismatch"));
    }

    #[test]
    fn ews3_sync_executes_cleanly_on_ms45_sim() {
        let mut sim = Ms45SimTransport::z4_25i_ms450();
        sim.rpm = 0;
        sim.voltage_mv = 13_100;
        let rep = align_ews3_dme_rolling_code(
            &mut sim,
            0x12,
            EWS3_DEFAULT_ROUTINE_ID,
            EWS3_SYNC_CONFIRMATION_PHRASE,
            false,
        );
        assert!(!rep.dry_run);
        assert!(rep.succeeded, "live sim sync failed: {:?}", rep.error);
        assert!(rep.steps.iter().any(|s| s.name == "EWS3 Rolling-Code Sync Routine" && s.ok));
    }
}
