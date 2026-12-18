//! Pre-flash safety interlocks (Milestone 6 — offline-ready, strictly read-only).
//!
//! Hard-gates any future write/flash command behind six blocking checks:
//! 1. Stable K-Line link (consecutive read-only TesterPresent / ident probes)
//! 2. Battery voltage >= 12.5 V (`check_flash_voltage`, OBD-II PID `0x42`)
//! 3. Engine off (`RPM == 0`, OBD-II PID `0x0C`)
//! 4. DME variant verification (`MS45.0` vs. `MS45.1`, rejects `MS43` / mismatch)
//! 5. Verified immutable stock backup on disk (re-hashed SHA-256 + read-only)
//! 6. Explicit two-step confirmation phrase matching the target ECU and backup ID

use crate::transport::Transport;
use serde::{Deserialize, Serialize};
use std::path::Path;

use super::backup::{list_backups, verify_backup};
use super::fingerprint::{read_dme_fingerprint, DmeVariant};
use super::{check_flash_voltage, identify, read_obd_pid, service};

/// Configurable thresholds for pre-flash safety evaluation.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FlashSafetyPolicy {
    pub min_volts: f64,
    pub max_rpm: f64,
    pub link_probes: u8,
    pub require_stock_backup: bool,
    pub expected_variant: Option<DmeVariant>,
    pub require_confirmation_token: bool,
}

impl Default for FlashSafetyPolicy {
    fn default() -> Self {
        Self {
            min_volts: 12.5,
            max_rpm: 0.0,
            link_probes: 3,
            require_stock_backup: true,
            expected_variant: Some(DmeVariant::Ms450),
            require_confirmation_token: true,
        }
    }
}

/// Outcome of a single pre-flash safety interlock check.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct InterlockCheck {
    pub id: String,
    pub label: String,
    pub passed: bool,
    pub blocking: bool,
    pub detail: String,
}

/// Full structured result returned by [`evaluate_pre_flash_safety`].
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PreFlashSafetyReport {
    pub target: u8,
    pub ready_to_flash: bool,
    pub voltage_v: Option<f64>,
    pub rpm: Option<f64>,
    pub dme_variant: Option<String>,
    pub verified_stock_backup_id: Option<String>,
    pub expected_confirmation_phrase: String,
    pub checks: Vec<InterlockCheck>,
    pub blockers: Vec<String>,
}

/// Parse an optional variant hint string (`"ms450"`, `"ms45.0"`, `"ms451"`, `"ms45.1"`).
pub fn parse_variant_hint(raw: Option<&str>) -> Option<DmeVariant> {
    let s = raw?.trim().to_ascii_lowercase();
    match s.as_str() {
        "ms450" | "ms45.0" => Some(DmeVariant::Ms450),
        "ms451" | "ms45.1" => Some(DmeVariant::Ms451),
        "ms43" => Some(DmeVariant::Ms43),
        _ => None,
    }
}

/// Deterministic two-step confirmation phrase that the UI must require the user
/// to confirm before any write path is allowed to execute.
pub fn build_confirmation_phrase(target: u8, stock_backup_id: Option<&str>) -> String {
    let suffix = match stock_backup_id {
        Some(id) if !id.is_empty() => {
            let short: String = id.chars().take(12).collect();
            short.to_ascii_uppercase()
        }
        _ => "NO-BACKUP".to_string(),
    };
    format!("FLASH-0X{target:02X}-{suffix}")
}

/// Probe K-Line / bus link stability using `count` consecutive read-only
/// `TesterPresent` (`3E 00`) frames, falling back to `identify` (`1A 80`) if
/// the ECU does not support `3E 00`.
fn probe_link_stability(t: &mut dyn Transport, target: u8, count: u8) -> (bool, String) {
    let probes = count.max(1);
    let mut ok_count = 0u8;
    for _ in 0..probes {
        let ok = match service(t, target, &[0x3E, 0x00]) {
            Ok(resp) if resp.first() == Some(&0x7E) => true,
            _ => identify(t, target).is_ok(),
        };
        if ok {
            ok_count += 1;
        }
    }
    if ok_count == probes {
        (
            true,
            format!("{ok_count}/{probes} consecutive K-Line link probes succeeded with zero drops"),
        )
    } else {
        (
            false,
            format!("Unstable link: only {ok_count}/{probes} consecutive probes succeeded"),
        )
    }
}

/// Read engine RPM via OBD-II Mode 01 PID `0x0C` (`((A * 256) + B) / 4.0`).
fn read_engine_rpm(t: &mut dyn Transport, target: u8) -> Result<f64, String> {
    let raw = read_obd_pid(t, target, 0x0C)?;
    if raw.len() < 2 {
        return Err(format!("Short RPM response: {:02X?}", raw));
    }
    let ticks = u16::from_be_bytes([raw[0], raw[1]]) as f64;
    Ok(ticks / 4.0)
}

/// Evaluate all pre-flash safety interlocks against `t` and `vault_dir`.
///
/// Strictly read-only: never erases, writes, or modifies ECU memory.
pub fn evaluate_pre_flash_safety(
    t: &mut dyn Transport,
    target: u8,
    vault_dir: &Path,
    policy: &FlashSafetyPolicy,
    confirmation_phrase: Option<&str>,
) -> PreFlashSafetyReport {
    let mut checks = Vec::with_capacity(6);

    // 1. Link stability
    let (link_ok, link_detail) = probe_link_stability(t, target, policy.link_probes);
    checks.push(InterlockCheck {
        id: "link_stability".to_string(),
        label: "Stable K-Line link".to_string(),
        passed: link_ok,
        blocking: true,
        detail: link_detail,
    });

    // 2. Battery voltage >= min_volts
    let (voltage_v, volt_ok, volt_detail) = match check_flash_voltage(t, target, policy.min_volts) {
        Ok(v) => (
            Some(v),
            true,
            format!("{v:.2} V (minimum {:.2} V)", policy.min_volts),
        ),
        Err(e) => (None, false, e),
    };
    checks.push(InterlockCheck {
        id: "battery_voltage".to_string(),
        label: format!("Battery voltage >= {:.1} V", policy.min_volts),
        passed: volt_ok,
        blocking: true,
        detail: volt_detail,
    });

    // 3. Engine off (RPM == 0)
    let (rpm, rpm_ok, rpm_detail) = match read_engine_rpm(t, target) {
        Ok(r) if r <= policy.max_rpm => (
            Some(r),
            true,
            format!("Engine off ({r:.0} RPM, KL15 ignition on)"),
        ),
        Ok(r) => (
            Some(r),
            false,
            format!("Engine is running ({r:.0} RPM) — turn engine OFF (ignition ON) before flashing"),
        ),
        Err(e) => (None, false, format!("Could not verify engine RPM: {e}")),
    };
    checks.push(InterlockCheck {
        id: "engine_off".to_string(),
        label: "Engine off (RPM = 0)".to_string(),
        passed: rpm_ok,
        blocking: true,
        detail: rpm_detail,
    });

    // 4. DME fingerprint & variant check
    let fp_res = read_dme_fingerprint(t, target);
    let (dme_variant, fp_vin, variant_ok, variant_detail) = match &fp_res {
        Ok(fp) => {
            let matches_expected = match policy.expected_variant {
                Some(exp) => fp.variant == exp,
                None => matches!(fp.variant, DmeVariant::Ms450 | DmeVariant::Ms451),
            };
            if matches_expected {
                (
                    Some(fp.variant_label.clone()),
                    fp.vin.clone(),
                    true,
                    format!("{} verified ({})", fp.variant_label, fp.o2_sensor_type),
                )
            } else {
                let exp_lbl = policy
                    .expected_variant
                    .map(|v| v.label())
                    .unwrap_or("MS45.0/MS45.1");
                (
                    Some(fp.variant_label.clone()),
                    fp.vin.clone(),
                    false,
                    format!(
                        "Detected {} but expected {} — refusing to mix incompatible binary layouts",
                        fp.variant_label, exp_lbl
                    ),
                )
            }
        }
        Err(e) => (
            None,
            None,
            false,
            format!("Could not fingerprint DME: {e}"),
        ),
    };
    checks.push(InterlockCheck {
        id: "dme_variant".to_string(),
        label: "DME variant match".to_string(),
        passed: variant_ok,
        blocking: true,
        detail: variant_detail,
    });

    // 5. Verified immutable stock backup on disk
    let (verified_stock_backup_id, backup_ok, backup_detail) = if !policy.require_stock_backup {
        (None, true, "Stock backup check disabled by policy".to_string())
    } else {
        match list_backups(vault_dir) {
            Ok(records) => {
                let mut found_id = None;
                let mut last_err = None;
                for rec in records.into_iter().filter(|r| r.is_stock && r.ecu_address == target) {
                    if let (Some(v1), Some(v2)) = (fp_vin.as_deref(), rec.vin.as_deref()) {
                        if !v1.eq_ignore_ascii_case(v2) {
                            continue;
                        }
                    }
                    match verify_backup(vault_dir, &rec.id) {
                        Ok(ver) if ver.valid && ver.read_only => {
                            found_id = Some((rec.id, rec.size_bytes, rec.sha256));
                            break;
                        }
                        Ok(ver) if !ver.valid => {
                            last_err = Some(format!(
                                "Stock backup {} failed SHA-256 verification (file modified or corrupt)",
                                rec.id
                            ));
                        }
                        Ok(ver) => {
                            last_err = Some(format!(
                                "Stock backup {} is not marked read-only on disk",
                                ver.id
                            ));
                        }
                        Err(e) => {
                            last_err = Some(format!("Stock backup verification error: {e}"));
                        }
                    }
                }
                match found_id {
                    Some((id, sz, sha)) => {
                        let short_sha: String = sha.chars().take(12).collect();
                        (
                            Some(id.clone()),
                            true,
                            format!("Verified read-only stock backup {id} ({sz} B, SHA-256 {short_sha}…)"),
                        )
                    }
                    None => (
                        None,
                        false,
                        last_err.unwrap_or_else(|| {
                            format!(
                                "No verified immutable stock backup found for ECU 0x{target:02X} — run a Read-Only Dump to Vault first"
                            )
                        }),
                    ),
                }
            }
            Err(e) => (None, false, format!("Unable to inspect backup vault: {e}")),
        }
    };
    checks.push(InterlockCheck {
        id: "stock_backup".to_string(),
        label: "Verified immutable stock backup".to_string(),
        passed: backup_ok,
        blocking: true,
        detail: backup_detail,
    });

    // 6. Explicit two-step confirmation phrase
    let expected_phrase = build_confirmation_phrase(target, verified_stock_backup_id.as_deref());
    let (confirm_ok, confirm_detail) = if !policy.require_confirmation_token {
        (true, "Confirmation phrase check disabled by policy".to_string())
    } else if verified_stock_backup_id.is_none() && policy.require_stock_backup {
        (
            false,
            "Waiting for verified stock backup before issuing confirmation phrase".to_string(),
        )
    } else {
        match confirmation_phrase.map(str::trim) {
            Some(given) if given.eq_ignore_ascii_case(&expected_phrase) => (
                true,
                format!("Two-step confirmation matched ({expected_phrase})"),
            ),
            Some(given) if !given.is_empty() => (
                false,
                format!("Confirmation phrase mismatch (got '{given}', expected '{expected_phrase}')"),
            ),
            _ => (
                false,
                format!("Two-step confirmation required — type '{expected_phrase}' to arm flash"),
            ),
        }
    };
    checks.push(InterlockCheck {
        id: "confirmation_token".to_string(),
        label: "Two-step confirmation".to_string(),
        passed: confirm_ok,
        blocking: true,
        detail: confirm_detail,
    });

    let blockers: Vec<String> = checks
        .iter()
        .filter(|c| c.blocking && !c.passed)
        .map(|c| format!("{}: {}", c.label, c.detail))
        .collect();
    let ready_to_flash = blockers.is_empty();

    PreFlashSafetyReport {
        target,
        ready_to_flash,
        voltage_v,
        rpm,
        dme_variant,
        verified_stock_backup_id,
        expected_confirmation_phrase: expected_phrase,
        checks,
        blockers,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::protocol::backup::{save_immutable_backup, BackupInput};
    use crate::transport::{Result as TResult, TransportError};
    use std::fs;
    use std::path::PathBuf;
    use std::sync::atomic::{AtomicU64, Ordering};

    static TMP_SEQ: AtomicU64 = AtomicU64::new(1);

    fn temp_vault(tag: &str) -> PathBuf {
        let n = TMP_SEQ.fetch_add(1, Ordering::Relaxed);
        let dir = std::env::temp_dir().join(format!(
            "beemuu_safety_test_{tag}_{}_{n}",
            std::process::id()
        ));
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();
        dir
    }

    struct MockSafetyTransport {
        voltage_mv: u16,
        rpm: u16,
        ident: Vec<u8>,
        vin: Vec<u8>,
        drop_link: bool,
    }

    impl MockSafetyTransport {
        fn healthy_ms450() -> Self {
            Self {
                voltage_mv: 13_200,
                rpm: 0,
                ident: b"SIEMENS MS45.0 5WK93022 HW:7548769 SW:4560".to_vec(),
                vin: b"4USBT33525L000001".to_vec(),
                drop_link: false,
            }
        }
    }

    impl Transport for MockSafetyTransport {
        fn name(&self) -> &'static str {
            "MockSafety"
        }
        fn request(&mut self, _target: u8, payload: &[u8]) -> TResult<Vec<u8>> {
            if self.drop_link {
                return Err(TransportError::Timeout);
            }
            match payload {
                [0x3E, 0x00] => Ok(vec![0x7E, 0x00]),
                [0x01, 0x42] => {
                    let b = self.voltage_mv.to_be_bytes();
                    Ok(vec![0x41, 0x42, b[0], b[1]])
                }
                [0x01, 0x0C] => {
                    let b = (self.rpm * 4).to_be_bytes();
                    Ok(vec![0x41, 0x0C, b[0], b[1]])
                }
                [0x1A, 0x80] => {
                    let mut r = vec![0x5A, 0x80];
                    r.extend_from_slice(&self.ident);
                    Ok(r)
                }
                [0x1A, 0x86 | 0x87 | 0x88 | 0x89] => Ok(vec![0x7F, 0x1A, 0x12]),
                [0x22, 0xF1, 0x90] => Ok(vec![0x7F, 0x22, 0x31]),
                [0x1A, 0x90] => {
                    let mut r = vec![0x5A, 0x90];
                    r.extend_from_slice(&self.vin);
                    Ok(r)
                }
                _ => Ok(vec![0x7F, payload[0], 0x11]),
            }
        }
    }

    fn seed_stock_backup(vault: &Path) -> String {
        let rec = save_immutable_backup(
            vault,
            BackupInput {
                vin: Some("4USBT33525L000001".to_string()),
                ecu_address: 0x12,
                label: "ms45_stock_test".to_string(),
                start_addr: 0x080000,
                is_stock: true,
                explicit_id: Some("stock_z4_001".to_string()),
            },
            &[0xAA; 256],
        )
        .unwrap();
        rec.id
    }

    #[test]
    fn all_interlocks_pass_with_verified_stock_backup_and_confirmation() {
        let vault = temp_vault("all_pass");
        let id = seed_stock_backup(&vault);
        let phrase = build_confirmation_phrase(0x12, Some(&id));

        let mut t = MockSafetyTransport::healthy_ms450();
        let rep = evaluate_pre_flash_safety(
            &mut t,
            0x12,
            &vault,
            &FlashSafetyPolicy::default(),
            Some(&phrase),
        );

        assert!(rep.ready_to_flash, "unexpected blockers: {:?}", rep.blockers);
        assert_eq!(rep.verified_stock_backup_id.as_deref(), Some("stock_z4_001"));
        assert_eq!(rep.dme_variant.as_deref(), Some("MS45.0"));
        assert!(rep.checks.iter().all(|c| c.passed));
        let _ = fs::remove_dir_all(&vault);
    }

    #[test]
    fn blocks_when_battery_voltage_below_minimum() {
        let vault = temp_vault("low_volt");
        let id = seed_stock_backup(&vault);
        let phrase = build_confirmation_phrase(0x12, Some(&id));

        let mut t = MockSafetyTransport::healthy_ms450();
        t.voltage_mv = 11_900;
        let rep = evaluate_pre_flash_safety(
            &mut t,
            0x12,
            &vault,
            &FlashSafetyPolicy::default(),
            Some(&phrase),
        );

        assert!(!rep.ready_to_flash);
        assert!(rep.checks.iter().any(|c| c.id == "battery_voltage" && !c.passed));
        let _ = fs::remove_dir_all(&vault);
    }

    #[test]
    fn blocks_when_engine_is_running() {
        let vault = temp_vault("rpm_high");
        let id = seed_stock_backup(&vault);
        let phrase = build_confirmation_phrase(0x12, Some(&id));

        let mut t = MockSafetyTransport::healthy_ms450();
        t.rpm = 750;
        let rep = evaluate_pre_flash_safety(
            &mut t,
            0x12,
            &vault,
            &FlashSafetyPolicy::default(),
            Some(&phrase),
        );

        assert!(!rep.ready_to_flash);
        assert!(rep.checks.iter().any(|c| c.id == "engine_off" && !c.passed));
        let _ = fs::remove_dir_all(&vault);
    }

    #[test]
    fn blocks_when_no_verified_stock_backup_exists() {
        let vault = temp_vault("no_backup");
        let mut t = MockSafetyTransport::healthy_ms450();
        let rep = evaluate_pre_flash_safety(
            &mut t,
            0x12,
            &vault,
            &FlashSafetyPolicy::default(),
            None,
        );

        assert!(!rep.ready_to_flash);
        assert!(rep.checks.iter().any(|c| c.id == "stock_backup" && !c.passed));
        let _ = fs::remove_dir_all(&vault);
    }

    #[test]
    fn blocks_when_stock_backup_is_tampered() {
        let vault = temp_vault("tampered");
        let id = seed_stock_backup(&vault);
        let bin_path = vault.join(format!("{id}.bin"));
        let mut perms = fs::metadata(&bin_path).unwrap().permissions();
        perms.set_readonly(false);
        fs::set_permissions(&bin_path, perms).unwrap();
        fs::write(&bin_path, [0x55u8; 256]).unwrap();

        let mut t = MockSafetyTransport::healthy_ms450();
        let rep = evaluate_pre_flash_safety(
            &mut t,
            0x12,
            &vault,
            &FlashSafetyPolicy::default(),
            Some(&build_confirmation_phrase(0x12, Some(&id))),
        );

        assert!(!rep.ready_to_flash);
        assert!(rep
            .checks
            .iter()
            .any(|c| c.id == "stock_backup" && !c.passed && c.detail.contains("SHA-256")));
        let _ = fs::remove_dir_all(&vault);
    }

    #[test]
    fn blocks_when_confirmation_phrase_missing_or_wrong() {
        let vault = temp_vault("bad_confirm");
        let _id = seed_stock_backup(&vault);
        let mut t = MockSafetyTransport::healthy_ms450();
        let rep = evaluate_pre_flash_safety(
            &mut t,
            0x12,
            &vault,
            &FlashSafetyPolicy::default(),
            Some("WRONG-PHRASE"),
        );

        assert!(!rep.ready_to_flash);
        assert!(rep
            .checks
            .iter()
            .any(|c| c.id == "confirmation_token" && !c.passed));
        let _ = fs::remove_dir_all(&vault);
    }
}
