//! Post-flash adaptation reset orchestrator and persistent JSONL flash audit log
//! (Milestone 6 — offline-ready).
//!
//! Records every flash attempt, dry run, and post-flash reset into an append-only
//! `flash-audit.jsonl` ledger under `~/beeemuu-exports/flash-vault/` with
//! timestamps, SHA-256 digests, ZB number, battery voltage, and per-step reset
//! outcomes.

use crate::transport::Transport;
use serde::{Deserialize, Serialize};
use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

use super::{clear_dtcs, routine};

/// A single post-flash ECU routine (e.g. fuel/throttle/VANOS adaptation reset).
///
/// Only standard KWP2000 DTC clearing (`14 FF FF`) is enabled by default;
/// vendor-specific `0x31` routine IDs must be explicitly supplied once
/// bench-verified on the target DME.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct AdaptationRoutine {
    pub id: String,
    pub label: String,
    pub sub_function: u8,
    pub routine_id: u16,
    pub verified: bool,
}

/// Ordered post-flash cleanup plan executed after a calibration/program write.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PostFlashResetPlan {
    pub clear_dtcs: bool,
    pub routines: Vec<AdaptationRoutine>,
    /// When `true`, records what would run without transmitting any write frames.
    pub dry_run: bool,
}

impl Default for PostFlashResetPlan {
    fn default() -> Self {
        Self {
            clear_dtcs: true,
            routines: Vec::new(),
            dry_run: true,
        }
    }
}

/// Result of one step inside [`run_post_flash_reset`].
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct ResetStepOutcome {
    pub id: String,
    pub label: String,
    pub executed: bool,
    pub ok: bool,
    pub detail: String,
}

/// One append-only entry stored in `flash-audit.jsonl`.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct FlashAuditEntry {
    pub id: String,
    pub timestamp_utc: String,
    pub ecu_address: u8,
    pub vin: Option<String>,
    pub zb_number: Option<String>,
    pub dme_variant: Option<String>,
    pub operation: String,
    pub stock_backup_id: Option<String>,
    pub pre_sha256: Option<String>,
    pub post_sha256: Option<String>,
    pub battery_voltage_v: Option<f64>,
    pub outcome: String,
    pub reset_steps: Vec<ResetStepOutcome>,
    pub notes: Option<String>,
}

/// Input context for recording a post-flash reset & audit trail entry.
#[derive(Debug, Clone, Default)]
pub struct AuditContext {
    pub vin: Option<String>,
    pub zb_number: Option<String>,
    pub dme_variant: Option<String>,
    pub operation: String,
    pub stock_backup_id: Option<String>,
    pub pre_sha256: Option<String>,
    pub post_sha256: Option<String>,
    pub battery_voltage_v: Option<f64>,
    pub notes: Option<String>,
}

/// Default audit ledger path: `<home>/beeemuu-exports/flash-vault/flash-audit.jsonl`.
pub fn default_audit_path() -> Result<PathBuf, String> {
    let vault = super::backup::default_vault_dir()?;
    Ok(vault.join("flash-audit.jsonl"))
}

fn now_unix_secs() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

fn next_entry_id(ts: u64, ecu_address: u8, op: &str) -> String {
    let clean_op: String = op
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() { c.to_ascii_lowercase() } else { '_' })
        .take(24)
        .collect();
    let suffix = if clean_op.is_empty() { "audit" } else { clean_op.as_str() };
    format!("audit_{ts}_0x{ecu_address:02x}_{suffix}")
}

/// Append a single [`FlashAuditEntry`] as one JSON line to `audit_path`.
pub fn append_audit_entry(audit_path: &Path, entry: &FlashAuditEntry) -> Result<(), String> {
    if let Some(parent) = audit_path.parent() {
        fs::create_dir_all(parent)
            .map_err(|e| format!("Failed to create audit directory {}: {e}", parent.display()))?;
    }
    let line = serde_json::to_string(entry)
        .map_err(|e| format!("Failed to serialize audit entry: {e}"))?;
    let mut file = OpenOptions::new()
        .create(true)
        .append(true)
        .open(audit_path)
        .map_err(|e| format!("Failed to open audit log {}: {e}", audit_path.display()))?;
    writeln!(file, "{line}")
        .map_err(|e| format!("Failed to write audit log {}: {e}", audit_path.display()))?;
    Ok(())
}

/// Read all entries from `audit_path`, returned newest-first.
/// Returns an empty vector if the file does not exist yet.
pub fn read_audit_log(audit_path: &Path) -> Result<Vec<FlashAuditEntry>, String> {
    if !audit_path.exists() {
        return Ok(Vec::new());
    }
    let raw = fs::read_to_string(audit_path)
        .map_err(|e| format!("Failed to read audit log {}: {e}", audit_path.display()))?;
    let mut entries = Vec::new();
    for (idx, line) in raw.lines().enumerate() {
        let trimmed = line.trim();
        if trimmed.is_empty() {
            continue;
        }
        let parsed: FlashAuditEntry = serde_json::from_str(trimmed).map_err(|e| {
            format!(
                "Corrupt JSON on line {} of {}: {e}",
                idx + 1,
                audit_path.display()
            )
        })?;
        entries.push(parsed);
    }
    entries.reverse();
    Ok(entries)
}

/// Execute a [`PostFlashResetPlan`] against `t` (or simulate it when
/// `plan.dry_run == true`) and append the resulting [`FlashAuditEntry`] to
/// `audit_path`.
pub fn run_post_flash_reset(
    t: &mut dyn Transport,
    target: u8,
    audit_path: &Path,
    plan: &PostFlashResetPlan,
    ctx: AuditContext,
) -> Result<FlashAuditEntry, String> {
    let mut steps = Vec::new();

    if plan.clear_dtcs {
        if plan.dry_run {
            steps.push(ResetStepOutcome {
                id: "clear_dtcs".to_string(),
                label: "Clear fault memory (KWP 14 FF FF)".to_string(),
                executed: false,
                ok: true,
                detail: "Dry run — skipped bus write".to_string(),
            });
        } else {
            match clear_dtcs(t, target) {
                Ok(()) => steps.push(ResetStepOutcome {
                    id: "clear_dtcs".to_string(),
                    label: "Clear fault memory (KWP 14 FF FF)".to_string(),
                    executed: true,
                    ok: true,
                    detail: "Fault memory cleared".to_string(),
                }),
                Err(e) => steps.push(ResetStepOutcome {
                    id: "clear_dtcs".to_string(),
                    label: "Clear fault memory (KWP 14 FF FF)".to_string(),
                    executed: true,
                    ok: false,
                    detail: e,
                }),
            }
        }
    }

    for r in &plan.routines {
        if plan.dry_run {
            steps.push(ResetStepOutcome {
                id: r.id.clone(),
                label: r.label.clone(),
                executed: false,
                ok: true,
                detail: format!(
                    "Dry run — would invoke routine 0x31 {:02X} {:04X} (verified={})",
                    r.sub_function, r.routine_id, r.verified
                ),
            });
        } else {
            match routine(t, target, r.sub_function, r.routine_id) {
                Ok(_) => steps.push(ResetStepOutcome {
                    id: r.id.clone(),
                    label: r.label.clone(),
                    executed: true,
                    ok: true,
                    detail: format!(
                        "Routine 0x{:04X} (sub 0x{:02X}) accepted",
                        r.routine_id, r.sub_function
                    ),
                }),
                Err(e) => steps.push(ResetStepOutcome {
                    id: r.id.clone(),
                    label: r.label.clone(),
                    executed: true,
                    ok: false,
                    detail: e,
                }),
            }
        }
    }

    let all_ok = steps.iter().all(|s| s.ok);
    let outcome = if plan.dry_run {
        "dry_run"
    } else if all_ok {
        "success"
    } else {
        "partial_failure"
    };

    let ts = now_unix_secs();
    let op = if ctx.operation.trim().is_empty() {
        "post_flash_reset".to_string()
    } else {
        ctx.operation
    };

    let entry = FlashAuditEntry {
        id: next_entry_id(ts, target, &op),
        timestamp_utc: format!("unix:{ts}"),
        ecu_address: target,
        vin: ctx.vin,
        zb_number: ctx.zb_number,
        dme_variant: ctx.dme_variant,
        operation: op,
        stock_backup_id: ctx.stock_backup_id,
        pre_sha256: ctx.pre_sha256,
        post_sha256: ctx.post_sha256,
        battery_voltage_v: ctx.battery_voltage_v,
        outcome: outcome.to_string(),
        reset_steps: steps,
        notes: ctx.notes,
    };

    append_audit_entry(audit_path, &entry)?;
    Ok(entry)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::transport::{Result as TResult, TransportError};
    use std::sync::atomic::{AtomicU64, Ordering};

    static TMP_SEQ: AtomicU64 = AtomicU64::new(1);

    fn temp_audit_file(tag: &str) -> PathBuf {
        let n = TMP_SEQ.fetch_add(1, Ordering::Relaxed);
        let dir = std::env::temp_dir().join(format!(
            "beemuu_audit_test_{tag}_{}_{n}",
            std::process::id()
        ));
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();
        dir.join("flash-audit.jsonl")
    }

    struct MockAuditTransport {
        responses: Vec<Vec<u8>>,
        sent: Vec<Vec<u8>>,
    }

    impl MockAuditTransport {
        fn new(responses: Vec<Vec<u8>>) -> Self {
            Self {
                responses,
                sent: Vec::new(),
            }
        }
    }

    impl Transport for MockAuditTransport {
        fn name(&self) -> &'static str {
            "MockAudit"
        }
        fn request(&mut self, _target: u8, payload: &[u8]) -> TResult<Vec<u8>> {
            self.sent.push(payload.to_vec());
            if self.sent.len() <= self.responses.len() {
                Ok(self.responses[self.sent.len() - 1].clone())
            } else {
                Err(TransportError::Timeout)
            }
        }
    }

    #[test]
    fn read_audit_log_returns_empty_when_file_missing() {
        let path = temp_audit_file("missing");
        assert!(read_audit_log(&path).unwrap().is_empty());
        let _ = fs::remove_dir_all(path.parent().unwrap());
    }

    #[test]
    fn append_and_read_audit_log_preserves_order_and_fields() {
        let path = temp_audit_file("roundtrip");
        let e1 = FlashAuditEntry {
            id: "audit_1".to_string(),
            timestamp_utc: "unix:100".to_string(),
            ecu_address: 0x12,
            vin: Some("4USBT33525L000001".to_string()),
            zb_number: Some("7561504".to_string()),
            dme_variant: Some("MS45.0".to_string()),
            operation: "partial_flash_128k".to_string(),
            stock_backup_id: Some("stock_z4_001".to_string()),
            pre_sha256: Some("aaaa".to_string()),
            post_sha256: Some("bbbb".to_string()),
            battery_voltage_v: Some(13.4),
            outcome: "success".to_string(),
            reset_steps: Vec::new(),
            notes: Some("bench test".to_string()),
        };
        let mut e2 = e1.clone();
        e2.id = "audit_2".to_string();
        e2.timestamp_utc = "unix:200".to_string();

        append_audit_entry(&path, &e1).unwrap();
        append_audit_entry(&path, &e2).unwrap();

        let loaded = read_audit_log(&path).unwrap();
        assert_eq!(loaded.len(), 2);
        // Newest first
        assert_eq!(loaded[0].id, "audit_2");
        assert_eq!(loaded[1].id, "audit_1");
        assert_eq!(loaded[1].zb_number.as_deref(), Some("7561504"));
        let _ = fs::remove_dir_all(path.parent().unwrap());
    }

    #[test]
    fn post_flash_reset_clears_dtcs_runs_routines_and_logs_audit() {
        let path = temp_audit_file("reset_ok");
        let mut t = MockAuditTransport::new(vec![
            vec![0x54],             // clear_dtcs ok
            vec![0x71, 0x01, 0x02, 0x03], // routine ok
        ]);
        let plan = PostFlashResetPlan {
            clear_dtcs: true,
            routines: vec![AdaptationRoutine {
                id: "fuel_adapt".to_string(),
                label: "Reset fuel adaptations".to_string(),
                sub_function: 0x01,
                routine_id: 0x0203,
                verified: true,
            }],
            dry_run: false,
        };
        let entry = run_post_flash_reset(
            &mut t,
            0x12,
            &path,
            &plan,
            AuditContext {
                vin: Some("4USBT33525L000001".to_string()),
                zb_number: Some("7561504".to_string()),
                dme_variant: Some("MS45.0".to_string()),
                battery_voltage_v: Some(13.2),
                ..Default::default()
            },
        )
        .unwrap();

        assert_eq!(entry.outcome, "success");
        assert_eq!(entry.reset_steps.len(), 2);
        assert!(entry.reset_steps.iter().all(|s| s.executed && s.ok));
        assert_eq!(t.sent.len(), 2);
        assert_eq!(read_audit_log(&path).unwrap().len(), 1);
        let _ = fs::remove_dir_all(path.parent().unwrap());
    }

    #[test]
    fn post_flash_reset_records_partial_failure_without_dropping_audit() {
        let path = temp_audit_file("partial_fail");
        let mut t = MockAuditTransport::new(vec![
            vec![0x54],                   // clear_dtcs ok
            vec![0x7F, 0x31, 0x31],       // routine rejected (requestOutOfRange)
        ]);
        let plan = PostFlashResetPlan {
            clear_dtcs: true,
            routines: vec![AdaptationRoutine {
                id: "vanos_adapt".to_string(),
                label: "Reset VANOS adaptations".to_string(),
                sub_function: 0x01,
                routine_id: 0x0204,
                verified: false,
            }],
            dry_run: false,
        };
        let entry = run_post_flash_reset(&mut t, 0x12, &path, &plan, AuditContext::default())
            .unwrap();

        assert_eq!(entry.outcome, "partial_failure");
        assert!(entry.reset_steps[0].ok);
        assert!(!entry.reset_steps[1].ok);
        assert_eq!(read_audit_log(&path).unwrap().len(), 1);
        let _ = fs::remove_dir_all(path.parent().unwrap());
    }

    #[test]
    fn post_flash_reset_dry_run_sends_zero_bus_frames() {
        let path = temp_audit_file("dry_run");
        let mut t = MockAuditTransport::new(vec![]);
        let plan = PostFlashResetPlan {
            clear_dtcs: true,
            routines: vec![AdaptationRoutine {
                id: "throttle_adapt".to_string(),
                label: "Reset throttle adaptations".to_string(),
                sub_function: 0x01,
                routine_id: 0x0205,
                verified: false,
            }],
            dry_run: true,
        };
        let entry = run_post_flash_reset(&mut t, 0x12, &path, &plan, AuditContext::default())
            .unwrap();

        assert_eq!(entry.outcome, "dry_run");
        assert!(t.sent.is_empty(), "dry_run must never transmit bus frames");
        assert!(entry.reset_steps.iter().all(|s| !s.executed && s.ok));
        assert_eq!(read_audit_log(&path).unwrap().len(), 1);
        let _ = fs::remove_dir_all(path.parent().unwrap());
    }
}
