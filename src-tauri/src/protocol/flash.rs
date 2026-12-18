//! MS45 128 KB partial & 1 MB full flash orchestrator (Milestone 6).
//!
//! Hard-gates every write sequence behind:
//! 1. Exact image size & 24-bit KWP address bounds
//! 2. [`ChecksumReport::flash_approved`] (`all_valid && all_verified && !demo_only`)
//! 3. [`PreFlashSafetyReport::ready_to_flash`] (K-Line link stability, battery
//!    voltage >= 12.5 V, RPM == 0, DME variant match, re-hashed immutable
//!    read-only stock backup on disk, and two-step confirmation phrase)
//! 4. Explicit `dry_run = false` opt-in (defaults to `dry_run = true`, sending
//!    zero write frames while verifying all gates and recording an audit entry)
//!
//! Every blocked, dry-run, failed, or succeeded execution appends a structured
//! record to `flash-audit.jsonl` so no flash attempt is ever unlogged.

use crate::transport::Transport;
use serde::{Deserialize, Serialize};
use std::path::Path;

use super::audit::{
    append_audit_entry, run_post_flash_reset, AuditContext, FlashAuditEntry, PostFlashResetPlan,
};
use super::backup::sha256_hex;
use super::checksum::{verify_layout, ChecksumLayout, ChecksumReport};
use super::safety::{evaluate_pre_flash_safety, FlashSafetyPolicy, PreFlashSafetyReport};
use super::security::{ms45, unlock_with_session, unlock_with_session_and_fn};
use super::{ecu_reset, request_download, request_transfer_exit, transfer_data};

/// Target MS45 memory window for a flash operation.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum FlashMode {
    /// Calibration-only 128 KB partial flash (`0x080000`, `131_072` bytes).
    Partial128k,
    /// Full 1 MB external flash (`0x000000`, `1_048_576` bytes).
    Full1m,
    /// Custom contiguous window (used for bench slices & simulator tests).
    Custom { start_addr: u32, len: usize },
}

impl FlashMode {
    pub fn start_addr(self) -> u32 {
        match self {
            FlashMode::Partial128k => 0x08_0000,
            FlashMode::Full1m => 0x00_0000,
            FlashMode::Custom { start_addr, .. } => start_addr,
        }
    }

    pub fn expected_len(self) -> usize {
        match self {
            FlashMode::Partial128k => 131_072,
            FlashMode::Full1m => 1_048_576,
            FlashMode::Custom { len, .. } => len,
        }
    }

    pub fn label(self) -> &'static str {
        match self {
            FlashMode::Partial128k => "ms45_partial_128k",
            FlashMode::Full1m => "ms45_full_1m",
            FlashMode::Custom { .. } => "ms45_custom_window",
        }
    }
}

/// Complete configuration for an MS45 flash run.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FlashPlan {
    pub target: u8,
    pub mode: FlashMode,
    pub security_session: u8,
    pub security_level: u8,
    pub data_format: u8,
    pub preferred_block_size: usize,
    pub max_block_retries: u8,
    pub reset_after_flash: bool,
    /// Defaults to `true`: verifies all gates and logs an audit record without
    /// transmitting any write/erase frames (`0x10`, `0x27`, `0x34`, `0x36`, `0x37`, `0x11`).
    pub dry_run: bool,
    pub safety_policy: FlashSafetyPolicy,
    pub confirmation_phrase: Option<String>,
    pub post_flash_reset: PostFlashResetPlan,
    pub notes: Option<String>,
}

impl Default for FlashPlan {
    fn default() -> Self {
        Self {
            target: ms45::DME_ADDRESS,
            mode: FlashMode::Partial128k,
            security_session: ms45::SESSION_PROGRAMMING,
            security_level: ms45::LEVEL_PROGRAMMING,
            data_format: 0x00,
            preferred_block_size: 240,
            max_block_retries: 2,
            reset_after_flash: true,
            dry_run: true,
            safety_policy: FlashSafetyPolicy::default(),
            confirmation_phrase: None,
            post_flash_reset: PostFlashResetPlan::default(),
            notes: None,
        }
    }
}

/// Lifecycle stage reported via progress callbacks.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum FlashStage {
    ChecksumVerify,
    SafetyCheck,
    DryRunComplete,
    SecurityAccess,
    RequestDownload,
    TransferData,
    RequestTransferExit,
    EcuReset,
    PostFlashAudit,
    Aborted,
}

/// Progress event emitted during [`execute_flash_with_progress`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct FlashProgress {
    pub stage: FlashStage,
    pub bytes_sent: usize,
    pub total_bytes: usize,
    pub block_seq: u8,
    pub detail: String,
}

/// Structured outcome of a flash or dry-run execution.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FlashOutcome {
    pub success: bool,
    pub dry_run: bool,
    pub mode_label: String,
    pub bytes_planned: usize,
    pub bytes_transferred: usize,
    pub blocks_transferred: usize,
    pub effective_block_size: usize,
    pub image_sha256: String,
    pub safety_report: Option<PreFlashSafetyReport>,
    pub checksum_report: Option<ChecksumReport>,
    pub audit_entry: Option<FlashAuditEntry>,
    pub error: Option<String>,
}

fn now_unix_secs() -> u64 {
    use std::time::{SystemTime, UNIX_EPOCH};
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

fn log_outcome_entry(
    audit_path: &Path,
    plan: &FlashPlan,
    image_sha256: &str,
    safety: Option<&PreFlashSafetyReport>,
    outcome: &str,
    detail: &str,
) -> Option<FlashAuditEntry> {
    let ts = now_unix_secs();
    let entry = FlashAuditEntry {
        id: format!("audit_{ts}_0x{:02x}_{}", plan.target, plan.mode.label()),
        timestamp_utc: format!("{ts}Z"),
        ecu_address: plan.target,
        vin: None,
        zb_number: None,
        dme_variant: safety.and_then(|s| s.dme_variant.clone()),
        operation: plan.mode.label().to_string(),
        stock_backup_id: safety.and_then(|s| s.verified_stock_backup_id.clone()),
        pre_sha256: None,
        post_sha256: Some(image_sha256.to_string()),
        battery_voltage_v: safety.and_then(|s| s.voltage_v),
        outcome: outcome.to_string(),
        reset_steps: Vec::new(),
        notes: Some(match &plan.notes {
            Some(n) if !n.is_empty() => format!("{n} | {detail}"),
            _ => detail.to_string(),
        }),
    };
    let _ = append_audit_entry(audit_path, &entry);
    Some(entry)
}

/// Execute a gated MS45 flash (or dry-run) with progress callbacks.
///
/// When `key_fn` is `Some`, uses that explicit seed→key closure; when `None`,
/// looks up the registered algorithm from `protocol::security::registry()`.
pub fn execute_flash_with_progress<F>(
    t: &mut dyn Transport,
    image: &[u8],
    layout: &ChecksumLayout,
    vault_dir: &Path,
    audit_path: &Path,
    plan: &FlashPlan,
    key_fn: Option<&dyn Fn(&[u8]) -> Vec<u8>>,
    mut on_progress: F,
) -> FlashOutcome
where
    F: FnMut(FlashProgress),
{
    let image_sha256 = sha256_hex(image);
    let expected_len = plan.mode.expected_len();
    let start_addr = plan.mode.start_addr();

    let abort = |stage_detail: String,
                 safety: Option<PreFlashSafetyReport>,
                 checksum: Option<ChecksumReport>,
                 audit_tag: &str,
                 bytes_sent: usize,
                 blocks: usize,
                 eff_blk: usize,
                 cb: &mut F|
     -> FlashOutcome {
        cb(FlashProgress {
            stage: FlashStage::Aborted,
            bytes_sent,
            total_bytes: image.len(),
            block_seq: 0,
            detail: stage_detail.clone(),
        });
        let audit_entry = log_outcome_entry(
            audit_path,
            plan,
            &image_sha256,
            safety.as_ref(),
            audit_tag,
            &stage_detail,
        );
        FlashOutcome {
            success: false,
            dry_run: plan.dry_run,
            mode_label: plan.mode.label().to_string(),
            bytes_planned: image.len(),
            bytes_transferred: bytes_sent,
            blocks_transferred: blocks,
            effective_block_size: eff_blk,
            image_sha256: image_sha256.clone(),
            safety_report: safety,
            checksum_report: checksum,
            audit_entry,
            error: Some(stage_detail),
        }
    };

    // Gate 1: Exact image size & 24-bit KWP address bounds
    if image.is_empty() || image.len() != expected_len {
        return abort(
            format!(
                "Image size {} bytes does not match {} (expected {} bytes)",
                image.len(),
                plan.mode.label(),
                expected_len
            ),
            None,
            None,
            "blocked_size",
            0,
            0,
            0,
            &mut on_progress,
        );
    }
    let end_addr = (start_addr as u64).saturating_add(image.len() as u64);
    if start_addr > 0x00FF_FFFF || end_addr > 0x0100_0000 {
        return abort(
            format!("Flash window 0x{start_addr:06X}+{} exceeds 24-bit KWP address space", image.len()),
            None,
            None,
            "blocked_bounds",
            0,
            0,
            0,
            &mut on_progress,
        );
    }

    // Gate 2: Checksum & signature approval
    on_progress(FlashProgress {
        stage: FlashStage::ChecksumVerify,
        bytes_sent: 0,
        total_bytes: image.len(),
        block_seq: 0,
        detail: format!("Verifying checksums against layout '{}'", layout.id),
    });
    let checksum_report = match verify_layout(image, layout) {
        Ok(rep) => rep,
        Err(e) => {
            return abort(
                format!("Checksum verification error: {e}"),
                None,
                None,
                "blocked_checksum",
                0,
                0,
                0,
                &mut on_progress,
            );
        }
    };
    if !checksum_report.flash_approved {
        let reason = if !checksum_report.all_valid {
            "One or more checksum zones do not match stored values".to_string()
        } else if checksum_report.demo_only {
            "Demo checksum layout cannot approve a live flash".to_string()
        } else {
            "One or more checksum zones are not bench-verified for this OSID".to_string()
        };
        return abort(
            format!("Checksum gate blocked flash: {reason}"),
            None,
            Some(checksum_report),
            "blocked_checksum",
            0,
            0,
            0,
            &mut on_progress,
        );
    }

    // Gate 3: Pre-flash safety interlocks (strictly read-only)
    on_progress(FlashProgress {
        stage: FlashStage::SafetyCheck,
        bytes_sent: 0,
        total_bytes: image.len(),
        block_seq: 0,
        detail: "Evaluating pre-flash safety interlocks".to_string(),
    });
    let safety_report = evaluate_pre_flash_safety(
        t,
        plan.target,
        vault_dir,
        &plan.safety_policy,
        plan.confirmation_phrase.as_deref(),
    );
    if !safety_report.ready_to_flash {
        let summary = safety_report.blockers.join("; ");
        return abort(
            format!("Pre-flash safety interlocks blocked flash: {summary}"),
            Some(safety_report),
            Some(checksum_report),
            "blocked_safety",
            0,
            0,
            0,
            &mut on_progress,
        );
    }

    // Gate 4: Dry-run short-circuit (zero write frames transmitted)
    let clamped_pref = plan.preferred_block_size.clamp(1, 250);
    if plan.dry_run {
        let detail = format!(
            "Dry run passed all safety & checksum gates ({} bytes planned @ 0x{start_addr:06X}, zero bus writes sent)",
            image.len()
        );
        on_progress(FlashProgress {
            stage: FlashStage::DryRunComplete,
            bytes_sent: 0,
            total_bytes: image.len(),
            block_seq: 0,
            detail: detail.clone(),
        });
        let audit_entry = log_outcome_entry(
            audit_path,
            plan,
            &image_sha256,
            Some(&safety_report),
            "dry_run_ready",
            &detail,
        );
        return FlashOutcome {
            success: true,
            dry_run: true,
            mode_label: plan.mode.label().to_string(),
            bytes_planned: image.len(),
            bytes_transferred: 0,
            blocks_transferred: 0,
            effective_block_size: clamped_pref,
            image_sha256,
            safety_report: Some(safety_report),
            checksum_report: Some(checksum_report),
            audit_entry,
            error: None,
        };
    }

    // Step 5: Programming session (0x10) + SecurityAccess (0x27)
    on_progress(FlashProgress {
        stage: FlashStage::SecurityAccess,
        bytes_sent: 0,
        total_bytes: image.len(),
        block_seq: 0,
        detail: format!(
            "Entering session 0x{:02X} and unlocking security level 0x{:02X}",
            plan.security_session, plan.security_level
        ),
    });
    let unlock_res = match key_fn {
        Some(f) => unlock_with_session_and_fn(
            t,
            plan.target,
            plan.security_session,
            plan.security_level,
            f,
        ),
        None => unlock_with_session(t, plan.target, plan.security_session, plan.security_level),
    };
    if let Err(e) = unlock_res {
        return abort(
            format!("SecurityAccess failed: {e}"),
            Some(safety_report),
            Some(checksum_report),
            "failed_security",
            0,
            0,
            0,
            &mut on_progress,
        );
    }

    // Step 6: RequestDownload (0x34)
    on_progress(FlashProgress {
        stage: FlashStage::RequestDownload,
        bytes_sent: 0,
        total_bytes: image.len(),
        block_seq: 0,
        detail: format!(
            "RequestDownload 0x{start_addr:06X} ({} bytes)",
            image.len()
        ),
    });
    let ecu_max_block = match request_download(
        t,
        plan.target,
        start_addr,
        image.len() as u32,
        plan.data_format,
    ) {
        Ok(max_len) => max_len,
        Err(e) => {
            return abort(
                format!("requestDownload (0x34) rejected: {e}"),
                Some(safety_report),
                Some(checksum_report),
                "failed_request_download",
                0,
                0,
                0,
                &mut on_progress,
            );
        }
    };
    let effective_block_size = if ecu_max_block > 0 {
        clamped_pref.min(ecu_max_block).clamp(1, 250)
    } else {
        clamped_pref
    };

    // Step 7: Chunked TransferData (0x36) with per-block retry
    let mut bytes_sent = 0usize;
    let mut blocks_sent = 0usize;
    let mut block_seq: u8 = 1;
    for chunk in image.chunks(effective_block_size) {
        let mut attempt = 0u8;
        loop {
            match transfer_data(t, plan.target, block_seq, chunk) {
                Ok(_) => break,
                Err(e) => {
                    if attempt < plan.max_block_retries {
                        attempt += 1;
                        continue;
                    }
                    return abort(
                        format!(
                            "transferData (0x36) failed at block {block_seq} (offset {bytes_sent}) after {} attempt(s): {e}",
                            attempt + 1
                        ),
                        Some(safety_report),
                        Some(checksum_report),
                        "failed_transfer_data",
                        bytes_sent,
                        blocks_sent,
                        effective_block_size,
                        &mut on_progress,
                    );
                }
            }
        }
        bytes_sent += chunk.len();
        blocks_sent += 1;
        on_progress(FlashProgress {
            stage: FlashStage::TransferData,
            bytes_sent,
            total_bytes: image.len(),
            block_seq,
            detail: format!("Transferred block {blocks_sent} ({bytes_sent}/{} bytes)", image.len()),
        });
        block_seq = block_seq.wrapping_add(1);
    }

    // Step 8: RequestTransferExit (0x37)
    on_progress(FlashProgress {
        stage: FlashStage::RequestTransferExit,
        bytes_sent,
        total_bytes: image.len(),
        block_seq,
        detail: "Finalizing transfer (0x37)".to_string(),
    });
    if let Err(e) = request_transfer_exit(t, plan.target) {
        return abort(
            format!("requestTransferExit (0x37) failed: {e}"),
            Some(safety_report),
            Some(checksum_report),
            "failed_transfer_exit",
            bytes_sent,
            blocks_sent,
            effective_block_size,
            &mut on_progress,
        );
    }

    // Step 9: Optional EcuReset (0x11 0x01)
    if plan.reset_after_flash {
        on_progress(FlashProgress {
            stage: FlashStage::EcuReset,
            bytes_sent,
            total_bytes: image.len(),
            block_seq,
            detail: "Resetting ECU (0x11 0x01)".to_string(),
        });
        if let Err(e) = ecu_reset(t, plan.target, 0x01) {
            return abort(
                format!("ecuReset (0x11) failed after transfer: {e}"),
                Some(safety_report),
                Some(checksum_report),
                "failed_ecu_reset",
                bytes_sent,
                blocks_sent,
                effective_block_size,
                &mut on_progress,
            );
        }
    }

    // Step 10: Post-flash adaptation/DTC reset & persistent JSONL audit log
    on_progress(FlashProgress {
        stage: FlashStage::PostFlashAudit,
        bytes_sent,
        total_bytes: image.len(),
        block_seq,
        detail: "Recording flash audit entry and running post-flash reset plan".to_string(),
    });
    let ctx = AuditContext {
        vin: None,
        zb_number: None,
        dme_variant: safety_report.dme_variant.clone(),
        operation: plan.mode.label().to_string(),
        stock_backup_id: safety_report.verified_stock_backup_id.clone(),
        pre_sha256: None,
        post_sha256: Some(image_sha256.clone()),
        battery_voltage_v: safety_report.voltage_v,
        notes: plan.notes.clone(),
    };
    let audit_entry = run_post_flash_reset(t, plan.target, audit_path, &plan.post_flash_reset, ctx).ok();

    FlashOutcome {
        success: true,
        dry_run: false,
        mode_label: plan.mode.label().to_string(),
        bytes_planned: image.len(),
        bytes_transferred: bytes_sent,
        blocks_transferred: blocks_sent,
        effective_block_size,
        image_sha256,
        safety_report: Some(safety_report),
        checksum_report: Some(checksum_report),
        audit_entry,
        error: None,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::protocol::audit::{read_audit_log, AdaptationRoutine};
    use crate::protocol::backup::{save_immutable_backup, BackupInput};
    use crate::protocol::checksum::{
        ms45_demo_partial_128k_layout, recalculate_layout, ChecksumAlgo, ChecksumZone, Crc32Spec,
        Endianness,
    };
    use crate::protocol::ms45_sim::Ms45SimTransport;
    use crate::protocol::safety::build_confirmation_phrase;
    use crate::protocol::security::algo;
    use std::fs;
    use std::path::PathBuf;
    use std::sync::atomic::{AtomicU64, Ordering};

    static SEQ: AtomicU64 = AtomicU64::new(1);

    fn temp_dir(tag: &str) -> PathBuf {
        let n = SEQ.fetch_add(1, Ordering::Relaxed);
        let dir = std::env::temp_dir().join(format!(
            "beemuu_flash_{tag}_{}_{n}",
            std::process::id()
        ));
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();
        dir
    }

    fn seed_stock_vault(vault_dir: &Path) -> String {
        let rec = save_immutable_backup(
            vault_dir,
            BackupInput {
                vin: Some("4USBT33525L000001".to_string()),
                ecu_address: ms45::DME_ADDRESS,
                label: "z4_stock".to_string(),
                start_addr: 0x08_0000,
                is_stock: true,
                explicit_id: Some("z4_stock_001".to_string()),
            },
            &[0xAAu8; 512],
        )
        .unwrap();
        build_confirmation_phrase(ms45::DME_ADDRESS, Some(&rec.id))
    }

    fn verified_custom_layout(len: usize) -> ChecksumLayout {
        ChecksumLayout {
            id: "bench_verified_sim".to_string(),
            label: "Bench-Verified Simulator Layout".to_string(),
            osid_family: "SIM_MS450".to_string(),
            expected_size_bytes: len,
            demo_only: false,
            zones: vec![ChecksumZone {
                id: "block_crc32".to_string(),
                label: "Block CRC-32/MPEG-2".to_string(),
                start_offset: 0,
                end_offset: len - 4,
                store_offset: len - 4,
                algorithm: ChecksumAlgo::Crc32(Crc32Spec::MPEG2),
                endianness: Endianness::Big,
                skip_ranges: vec![],
                verified: true,
            }],
            signatures: vec![],
        }
    }

    #[test]
    fn blocks_when_checksum_layout_is_demo_only_and_logs_audit() {
        let dir = temp_dir("blocked_demo");
        let vault = dir.join("vault");
        let audit = dir.join("flash-audit.jsonl");
        let phrase = seed_stock_vault(&vault);

        let mut sim = Ms45SimTransport::z4_25i_ms450();
        let layout = ms45_demo_partial_128k_layout();
        let mut image = vec![0xFFu8; 131_072];
        recalculate_layout(&mut image, &layout).unwrap();

        let plan = FlashPlan {
            mode: FlashMode::Partial128k,
            dry_run: false,
            confirmation_phrase: Some(phrase),
            ..Default::default()
        };

        let out = execute_flash_with_progress(
            &mut sim,
            &image,
            &layout,
            &vault,
            &audit,
            &plan,
            None,
            |_| {},
        );
        assert!(!out.success);
        assert_eq!(out.bytes_transferred, 0);
        assert_eq!(sim.written_bytes, 0);
        assert!(out.error.as_deref().unwrap().contains("Demo checksum layout"));
        let log = read_audit_log(&audit).unwrap();
        assert_eq!(log.len(), 1);
        assert_eq!(log[0].outcome, "blocked_checksum");
        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn blocks_when_battery_voltage_too_low_with_zero_writes() {
        let dir = temp_dir("blocked_voltage");
        let vault = dir.join("vault");
        let audit = dir.join("flash-audit.jsonl");
        let phrase = seed_stock_vault(&vault);

        let mut sim = Ms45SimTransport::z4_25i_ms450();
        sim.voltage_mv = 11_900; // below 12.5 V gate
        let layout = verified_custom_layout(512);
        let mut image = vec![0x42u8; 512];
        recalculate_layout(&mut image, &layout).unwrap();

        let plan = FlashPlan {
            mode: FlashMode::Custom {
                start_addr: 0x08_0000,
                len: 512,
            },
            dry_run: false,
            confirmation_phrase: Some(phrase),
            ..Default::default()
        };

        let out = execute_flash_with_progress(
            &mut sim,
            &image,
            &layout,
            &vault,
            &audit,
            &plan,
            None,
            |_| {},
        );
        assert!(!out.success);
        assert_eq!(sim.written_bytes, 0);
        assert!(out.error.as_deref().unwrap().contains("safety interlocks"));
        assert_eq!(read_audit_log(&audit).unwrap()[0].outcome, "blocked_safety");
        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn dry_run_passes_all_gates_without_sending_write_frames() {
        let dir = temp_dir("dry_run_ok");
        let vault = dir.join("vault");
        let audit = dir.join("flash-audit.jsonl");
        let phrase = seed_stock_vault(&vault);

        let mut sim = Ms45SimTransport::z4_25i_ms450();
        let layout = verified_custom_layout(512);
        let mut image = vec![0x33u8; 512];
        recalculate_layout(&mut image, &layout).unwrap();

        let plan = FlashPlan {
            mode: FlashMode::Custom {
                start_addr: 0x08_0000,
                len: 512,
            },
            dry_run: true,
            confirmation_phrase: Some(phrase),
            ..Default::default()
        };

        let out = execute_flash_with_progress(
            &mut sim,
            &image,
            &layout,
            &vault,
            &audit,
            &plan,
            None,
            |_| {},
        );
        assert!(out.success, "error: {:?}", out.error);
        assert!(out.dry_run);
        assert_eq!(out.bytes_transferred, 0);
        assert_eq!(sim.written_bytes, 0);
        assert_eq!(read_audit_log(&audit).unwrap()[0].outcome, "dry_run_ready");
        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn live_flash_against_ms45_sim_negotiates_block_size_transfers_resets_and_audits() {
        let dir = temp_dir("live_sim_flash");
        let vault = dir.join("vault");
        let audit = dir.join("flash-audit.jsonl");
        let phrase = seed_stock_vault(&vault);

        let mut sim = Ms45SimTransport::z4_25i_ms450();
        let key_fn = algo::xor_u32(sim.key_xor_mask());
        let layout = verified_custom_layout(600);
        let mut image = vec![0x5Au8; 600];
        recalculate_layout(&mut image, &layout).unwrap();

        let plan = FlashPlan {
            mode: FlashMode::Custom {
                start_addr: 0x08_0000,
                len: 600,
            },
            preferred_block_size: 240, // sim caps at 128 -> 5 blocks (128*4 + 88)
            dry_run: false,
            confirmation_phrase: Some(phrase),
            post_flash_reset: PostFlashResetPlan {
                clear_dtcs: true,
                routines: vec![AdaptationRoutine {
                    id: "sim_adapt".to_string(),
                    label: "Sim adaptation reset".to_string(),
                    sub_function: 0x01,
                    routine_id: 0x0203,
                    verified: false,
                }],
                dry_run: false,
            },
            ..Default::default()
        };

        let mut stages = Vec::new();
        let out = execute_flash_with_progress(
            &mut sim,
            &image,
            &layout,
            &vault,
            &audit,
            &plan,
            Some(&*key_fn),
            |p| stages.push(p.stage),
        );

        assert!(out.success, "error: {:?}", out.error);
        assert!(!out.dry_run);
        assert_eq!(out.effective_block_size, 128);
        assert_eq!(out.bytes_transferred, 600);
        assert_eq!(out.blocks_transferred, 5);
        assert_eq!(sim.written_bytes, 600);
        assert!(stages.contains(&FlashStage::SecurityAccess));
        assert!(stages.contains(&FlashStage::RequestDownload));
        assert!(stages.contains(&FlashStage::TransferData));
        assert!(stages.contains(&FlashStage::RequestTransferExit));
        assert!(stages.contains(&FlashStage::EcuReset));
        assert!(stages.contains(&FlashStage::PostFlashAudit));

        let log = read_audit_log(&audit).unwrap();
        assert_eq!(log.len(), 1);
        assert_eq!(log[0].outcome, "success");
        assert_eq!(log[0].post_sha256.as_deref(), Some(out.image_sha256.as_str()));
        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn aborts_and_audits_when_security_key_rejected() {
        let dir = temp_dir("bad_key");
        let vault = dir.join("vault");
        let audit = dir.join("flash-audit.jsonl");
        let phrase = seed_stock_vault(&vault);

        let mut sim = Ms45SimTransport::z4_25i_ms450();
        let bad_key = algo::xor_u32(0x0000_0001);
        let layout = verified_custom_layout(256);
        let mut image = vec![0x11u8; 256];
        recalculate_layout(&mut image, &layout).unwrap();

        let plan = FlashPlan {
            mode: FlashMode::Custom {
                start_addr: 0x08_0000,
                len: 256,
            },
            dry_run: false,
            confirmation_phrase: Some(phrase),
            ..Default::default()
        };

        let out = execute_flash_with_progress(
            &mut sim,
            &image,
            &layout,
            &vault,
            &audit,
            &plan,
            Some(&*bad_key),
            |_| {},
        );
        assert!(!out.success);
        assert_eq!(sim.written_bytes, 0);
        assert!(out.error.as_deref().unwrap().contains("SecurityAccess failed"));
        assert_eq!(read_audit_log(&audit).unwrap()[0].outcome, "failed_security");
        let _ = fs::remove_dir_all(&dir);
    }
}
