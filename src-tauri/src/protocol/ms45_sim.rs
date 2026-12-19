//! Offline 2005 BMW Z4 (E85 2.5i M54B25 Automatic) Siemens MS45.0 simulator
//! and JSON K-Line session replay fixtures (Milestone 7 — offline-ready).
//!
//! Provides:
//! - [`Ms45SimTransport`]: stateful virtual MS45.0 DME implementing
//!   `Transport` for end-to-end offline regression testing of fingerprinting,
//!   chunked KWP `0x23` dumps, `0x27` SecurityAccess, pre-flash interlocks,
//!   `0x34`/`0x36`/`0x37`/`0x11` flash state machines, and post-flash resets.
//! - [`SessionFixture`] & [`ReplayTransport`]: JSON-serializable K-Line
//!   request/response fixtures so real vehicle captures can be replayed
//!   deterministically in `cargo test` without hardware.

use crate::transport::{Result as TResult, Transport, TransportError};
use serde::{Deserialize, Serialize};

use super::security::ms45;

/// One recorded K-Line/UDS diagnostic exchange in a [`SessionFixture`].
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct SessionFrame {
    pub target: u8,
    pub request_hex: String,
    pub response_hex: String,
}

/// Portable JSON fixture representing a recorded vehicle or bench session.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct SessionFixture {
    pub name: String,
    pub description: String,
    pub vehicle: String,
    pub frames: Vec<SessionFrame>,
}

impl SessionFixture {
    pub fn to_json(&self) -> Result<String, String> {
        serde_json::to_string_pretty(self)
            .map_err(|e| format!("Failed to serialize session fixture: {e}"))
    }

    pub fn from_json(raw: &str) -> Result<Self, String> {
        serde_json::from_str(raw)
            .map_err(|e| format!("Failed to parse session fixture JSON: {e}"))
    }
}

fn encode_hex(bytes: &[u8]) -> String {
    let mut out = String::with_capacity(bytes.len() * 2);
    for b in bytes {
        use std::fmt::Write;
        let _ = write!(&mut out, "{b:02X}");
    }
    out
}

fn decode_hex(hex: &str) -> Result<Vec<u8>, String> {
    let clean: String = hex.chars().filter(|c| !c.is_ascii_whitespace()).collect();
    if clean.len() % 2 != 0 {
        return Err(format!("Odd hex length ({}) in fixture", clean.len()));
    }
    let mut out = Vec::with_capacity(clean.len() / 2);
    let bytes = clean.as_bytes();
    for pair in bytes.chunks_exact(2) {
        let s = std::str::from_utf8(pair).map_err(|e| e.to_string())?;
        let val = u8::from_str_radix(s, 16)
            .map_err(|e| format!("Invalid hex byte '{s}': {e}"))?;
        out.push(val);
    }
    Ok(out)
}

/// Deterministic `Transport` that replays a recorded [`SessionFixture`] frame
/// by frame, failing with `BadFrame` if a request deviates from the fixture.
pub struct ReplayTransport {
    frames: Vec<(u8, Vec<u8>, Vec<u8>)>,
    cursor: usize,
}

impl ReplayTransport {
    pub fn from_fixture(fixture: &SessionFixture) -> Result<Self, String> {
        let mut frames = Vec::with_capacity(fixture.frames.len());
        for f in &fixture.frames {
            let req = decode_hex(&f.request_hex)?;
            let resp = decode_hex(&f.response_hex)?;
            frames.push((f.target, req, resp));
        }
        Ok(Self { frames, cursor: 0 })
    }

    pub fn remaining(&self) -> usize {
        self.frames.len().saturating_sub(self.cursor)
    }
}

impl Transport for ReplayTransport {
    fn name(&self) -> &'static str {
        "ReplayFixture"
    }

    fn request(&mut self, target: u8, payload: &[u8]) -> TResult<Vec<u8>> {
        let Some((exp_target, exp_req, resp)) = self.frames.get(self.cursor) else {
            return Err(TransportError::Timeout);
        };
        if target != *exp_target || payload != exp_req.as_slice() {
            return Err(TransportError::BadFrame(format!(
                "Fixture mismatch at frame {}: expected (0x{exp_target:02X}, {}) got (0x{target:02X}, {})",
                self.cursor,
                encode_hex(exp_req),
                encode_hex(payload),
            )));
        }
        self.cursor += 1;
        Ok(resp.clone())
    }
}

/// Stateful virtual 2005 BMW Z4 2.5i Automatic Siemens MS45.0 DME.
pub struct Ms45SimTransport {
    pub voltage_mv: u16,
    pub rpm: u16,
    pub session: u8,
    pub unlocked: bool,
    pub failed_key_attempts: u8,
    pub vin: [u8; 17],
    pub dtcs: Vec<(u8, u8, u8)>,
    pub cal_flash: Vec<u8>,
    pub download_active: bool,
    pub written_bytes: usize,
    seed: u32,
    key_xor_mask: u32,
    traffic: Vec<SessionFrame>,
}

impl Ms45SimTransport {
    /// Create a default healthy 2005 E85 Z4 2.5i MS45.0 bench/car simulator
    /// (KL15 ignition ON, 13.4 V battery tender, 0 RPM, 128 KB calibration
    /// window mapped at `0x080000..0x0A0000`).
    pub fn z4_25i_ms450() -> Self {
        let mut cal_flash = vec![0xFFu8; 131_072];
        let tag = b"SIEMENS MS45.0 5WK93022 ZB:7561504 SW:4560 E85_25I_AUTO";
        cal_flash[0x0040..0x0040 + tag.len()].copy_from_slice(tag);
        // Seed deterministic ramp in calibration table region for checksum/diff checks
        for (i, b) in cal_flash[0x0200..0x0400].iter_mut().enumerate() {
            *b = (i & 0xFF) as u8;
        }
        Self {
            voltage_mv: 13_400,
            rpm: 0,
            session: ms45::SESSION_DEFAULT,
            unlocked: false,
            failed_key_attempts: 0,
            vin: *b"4USBT33525L000001",
            dtcs: vec![(0x27, 0x82, 0x28), (0x28, 0xA0, 0x20)],
            cal_flash,
            download_active: false,
            written_bytes: 0,
            seed: 0x1357_2468,
            key_xor_mask: 0x5AA5_1234,
            traffic: Vec::new(),
        }
    }

    /// Export all recorded frames from this simulator run as a [`SessionFixture`].
    pub fn export_fixture(&self, name: &str, description: &str) -> SessionFixture {
        SessionFixture {
            name: name.to_string(),
            description: description.to_string(),
            vehicle: "2005 BMW Z4 E85 2.5i Automatic (Siemens MS45.0)".to_string(),
            frames: self.traffic.clone(),
        }
    }

    pub fn key_xor_mask(&self) -> u32 {
        self.key_xor_mask
    }

    fn handle_request(&mut self, target: u8, payload: &[u8]) -> TResult<Vec<u8>> {
        // Also answer E85 KWP2000 chassis modules DSC MK60 (0x29) and EPS (0x30)
        // so the virtual 2005 Z4 simulator exercises multi-ECU E85 live data & scans.
        if target == 0x29 {
            let resp = match payload {
                [0x3E, ..] => vec![0x7E, 0x00],
                [0x1A, 0x80] => b"\x5A\x80DSC_MK60 E85 Z4 6769162".to_vec(),
                [0x18, 0x02, ..] => vec![0x58, 0x00],
                [0x14, ..] => vec![0x54],
                [0x21, 0x02] => vec![0x61, 0x02, 0x00, 0x00],
                [0x21, 0x04] => vec![0x61, 0x04, 0x00],
                [0x21, 0x05] => vec![0x61, 0x05, 0x00],
                [0x21, 0x06] => vec![0x61, 0x06, 0x00, 0x05],
                // 4 wheel speeds (FL, FR, RL, RR — u16 BE each, 0 km/h at idle)
                [0x21, 0x07] => vec![0x61, 0x07, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00],
                [0x22, 0x01, 0xF5] => vec![0x62, 0x01, 0xF5, 0x00, 0x00],
                [0x22, 0x03, 0x16] => vec![0x62, 0x03, 0x16, 0x02, 0xEE],
                [0x22, 0x04, 0x3F] => vec![0x62, 0x04, 0x3F, 0x00, 0x00],
                _ => vec![0x7F, *payload.first().unwrap_or(&0x00), 0x11],
            };
            return Ok(resp);
        }
        if target == 0x30 {
            let resp = match payload {
                [0x3E, ..] => vec![0x7E, 0x00],
                [0x1A, 0x80] => b"\x5A\x80EPS_85_2 E85 Z4 6774999".to_vec(),
                [0x18, 0x02, ..] => vec![0x58, 0x00],
                [0x14, ..] => vec![0x54],
                _ => vec![0x7F, *payload.first().unwrap_or(&0x00), 0x11],
            };
            return Ok(resp);
        }
        if target != ms45::DME_ADDRESS {
            return Err(TransportError::Timeout);
        }

        let resp = match payload {
            // TesterPresent
            [0x3E, 0x00] => vec![0x7E, 0x00],
            // DiagnosticSessionControl
            [0x10, sess] => {
                self.session = *sess;
                self.unlocked = false;
                self.download_active = false;
                vec![0x50, *sess]
            }
            // EcuReset
            [0x11, reset_type] => {
                self.session = ms45::SESSION_DEFAULT;
                self.unlocked = false;
                self.download_active = false;
                vec![0x51, *reset_type]
            }
            // KWP ReadEcuIdentification 1A 80 (BCD BMW IDENT: HW 07548769, SW 4560)
            [0x1A, 0x80] => vec![
                0x5A, 0x80, 0x07, 0x54, 0x87, 0x69, 0x03, 0x12, 0x00, 0x05, 0x03, 0x14, 0x22, 0x01,
                0x45, 0x60,
            ],
            // KWP ReadEcuIdentification 1A 86 (extended ASCII)
            [0x1A, 0x86] => {
                let mut r = vec![0x5A, 0x86];
                r.extend_from_slice(b"SIEMENS MS45.0 5WK93022 HW:7548769 SW:4560");
                r
            }
            // KWP ReadEcuIdentification 1A 87 (current AIF/UIF slot, BCD layout)
            [0x1A, 0x87] => {
                let mut r = vec![0x5A, 0x87];
                r.extend_from_slice(&self.vin[10..17]); // 7-char short VIN
                r.extend_from_slice(&[0x07, 0x56, 0x15, 0x04]); // ZB 7561504
                r.extend_from_slice(&[0x20, 0x05, 0x03, 0x14]); // 2005-03-14
                r.extend_from_slice(&[0x01, 0x23, 0x45]); // dealer
                r
            }
            [0x1A, 0x88 | 0x89] => vec![0x7F, 0x1A, 0x12],
            // KWP VIN
            [0x1A, 0x90] => {
                let mut r = vec![0x5A, 0x90];
                r.extend_from_slice(&self.vin);
                r
            }
            // Reject UDS VIN so E-series KWP 1A 90 fallback is exercised
            [0x22, 0xF1, 0x90] => vec![0x7F, 0x22, 0x31],
            // MS45.0 KWP2000 .PRG live-data & readiness responses (ms450ds0.prg)
            [0x21, 0x05] => vec![0x61, 0x05, 0x00, 0x07, 0x6D, 0x00], // STATUS_READINESS (all 5 supported ready)
            [0x21, 0x06] => vec![0x61, 0x06, 0x00],                   // STATUS_SYNC_MODE (accepted)
            [0x21, 0x0A, ..] => vec![0x61, 0x0A, 0x19, 0x82, 0x55, 0x7A], // FS_LESEN_FREEZE_FRAME snapshot
            [0x21, 0x20 | 0xDA | 0xDF] => vec![0x61, payload[1], 0x03], // System checks complete (valid)
            [0x21, 0x41..=0x44] => vec![0x61, payload[1], 0x50],      // O2 heaters ~31%
            [0x21, 0x49] => vec![0x61, 0x49, 0x00],                   // STATUS_EWS_LOCK unlocked
            [0x21, 0x4C] => vec![0x61, 0x4C, 0x01, 0x18],             // Injection pulse ~2.80 ms
            [0x21, 0x54] => vec![0x61, 0x54, 68],                     // IAT 28 C
            [0x21, 0x55] => vec![0x61, 0x55, 132],                    // Coolant 92 C
            [0x21, 0xA3] => vec![0x61, 0xA3, 139],                    // Battery 13.9 V
            // Multi-byte MS45.0 DIDs (unpacked via LiveParam.offset)
            // 22 4003: 6-cylinder roughness (i16 BE x 6)
            [0x22, 0x40, 0x03] => vec![0x62, 0x40, 0x03, 0x00, 0x05, 0xFF, 0xFC, 0x00, 0x02, 0x00, 0x08, 0xFF, 0xF9, 0x00, 0x03],
            // 22 4006: Intake & Exhaust VANOS cam adaptation (i16 BE x 2)
            [0x22, 0x40, 0x06] => vec![0x62, 0x40, 0x06, 0x00, 0x0C, 0xFF, 0xF4],
            // 22 400A: Bank 1 & Bank 2 mixture adaptation (i16 BE x 2)
            [0x22, 0x40, 0x0A] => vec![0x62, 0x40, 0x0A, 0x00, 0x14, 0xFF, 0xF0],
            // OBD-II Mode 01 PID 0x42 (battery voltage mV)
            [0x01, 0x42] => {
                let b = self.voltage_mv.to_be_bytes();
                vec![0x41, 0x42, b[0], b[1]]
            }
            // OBD-II Mode 01 PID 0x0C (RPM * 4)
            [0x01, 0x0C] => {
                let b = (self.rpm.saturating_mul(4)).to_be_bytes();
                vec![0x41, 0x0C, b[0], b[1]]
            }
            // Additional M54B25 / MS45.0 OBD-II Mode 01 PIDs for Live Data simulator mode
            [0x01, 0x04] => vec![0x41, 0x04, 0x38],             // Engine load ~22%
            [0x01, 0x05] => vec![0x41, 0x05, 132],              // Coolant 92 C (132 - 40)
            [0x01, 0x06] => vec![0x41, 0x06, 129],              // STFT B1 +0.8%
            [0x01, 0x07] => vec![0x41, 0x07, 130],              // LTFT B1 +1.6%
            [0x01, 0x08] => vec![0x41, 0x08, 127],              // STFT B2 -0.8%
            [0x01, 0x09] => vec![0x41, 0x09, 129],              // LTFT B2 +0.8%
            [0x01, 0x0D] => vec![0x41, 0x0D, 0],                // Vehicle speed 0 km/h
            [0x01, 0x0E] => vec![0x41, 0x0E, 148],              // Ignition timing +10 deg
            [0x01, 0x0F] => vec![0x41, 0x0F, 68],               // IAT 28 C (68 - 40)
            [0x01, 0x10] => vec![0x41, 0x10, 0x01, 0x7C],       // MAF 3.80 g/s (380 / 100)
            [0x01, 0x11] => vec![0x41, 0x11, 0x20],             // Throttle ~12.5%
            [0x01, 0x1F] => vec![0x41, 0x1F, 0x01, 0x2C],       // Run time 300 s
            [0x01, 0x2E] => vec![0x41, 0x2E, 0x14],             // Evap purge ~7.8%
            [0x01, 0x46] => vec![0x41, 0x46, 64],               // Ambient 24 C (64 - 40)
            [0x01, 0x5C] => vec![0x41, 0x5C, 136],              // Oil temp 96 C (136 - 40)
            // Read DTCs (18 02 FF FF)
            [0x18, 0x02, 0xFF, 0xFF] => {
                let mut r = vec![0x58, self.dtcs.len() as u8];
                for &(hi, lo, st) in &self.dtcs {
                    r.extend_from_slice(&[hi, lo, st]);
                }
                r
            }
            // Clear DTCs (14 FF FF)
            [0x14, 0xFF, 0xFF] => {
                self.dtcs.clear();
                vec![0x54]
            }
            // RoutineControl (31 sub hi lo)
            // KWP2000 0x30 InputOutputControlByLocalIdentifier (ms450ds0.prg STEUERN_* actuators)
            [0x30, local_id, ..] => vec![0x70, *local_id, 0x07],
            [0x31, sub, hi, lo] => vec![0x71, *sub, *hi, *lo],
            // SecurityAccess requestSeed
            [0x27, sub] if sub % 2 == 1 => {
                if self.failed_key_attempts >= 3 {
                    vec![0x7F, 0x27, 0x36]
                } else if self.unlocked {
                    vec![0x67, *sub, 0x00, 0x00, 0x00, 0x00]
                } else {
                    let mut r = vec![0x67, *sub];
                    r.extend_from_slice(&self.seed.to_be_bytes());
                    r
                }
            }
            // SecurityAccess sendKey
            [0x27, sub, k0, k1, k2, k3] if sub % 2 == 0 => {
                if self.failed_key_attempts >= 3 {
                    vec![0x7F, 0x27, 0x36]
                } else {
                    let given = u32::from_be_bytes([*k0, *k1, *k2, *k3]);
                    if given == (self.seed ^ self.key_xor_mask) {
                        self.unlocked = true;
                        self.failed_key_attempts = 0;
                        vec![0x67, *sub]
                    } else {
                        self.failed_key_attempts += 1;
                        if self.failed_key_attempts >= 3 {
                            vec![0x7F, 0x27, 0x36]
                        } else {
                            vec![0x7F, 0x27, 0x35]
                        }
                    }
                }
            }
            // ReadMemoryByAddress (23 a2 a1 a0 size) mapped into 0x080000..0x0A0000
            [0x23, a2, a1, a0, size] => {
                let addr = u32::from_be_bytes([0, *a2, *a1, *a0]);
                let len = *size as usize;
                if addr >= 0x080000 && (addr - 0x080000) as usize + len <= self.cal_flash.len() {
                    let start = (addr - 0x080000) as usize;
                    let mut r = Vec::with_capacity(1 + len);
                    r.push(0x63);
                    r.extend_from_slice(&self.cal_flash[start..start + len]);
                    r
                } else {
                    vec![0x7F, 0x23, 0x31]
                }
            }
            // RequestDownload (34 a2 a1 a0 fmt s2 s1 s0) — requires programming session + unlock
            [0x34, _, _, _, _, _, _, _] => {
                if self.session != ms45::SESSION_PROGRAMMING {
                    vec![0x7F, 0x34, 0x22]
                } else if !self.unlocked {
                    vec![0x7F, 0x34, 0x33]
                } else {
                    self.download_active = true;
                    self.written_bytes = 0;
                    vec![0x74, 0x00, 0x80] // max block 128 B
                }
            }
            // TransferData (36 seq data...)
            [0x36, seq, rest @ ..] => {
                if !self.download_active {
                    vec![0x7F, 0x36, 0x22]
                } else {
                    self.written_bytes += rest.len();
                    vec![0x76, *seq]
                }
            }
            // RequestTransferExit (37)
            [0x37] => {
                if !self.download_active {
                    vec![0x7F, 0x37, 0x22]
                } else {
                    self.download_active = false;
                    vec![0x77]
                }
            }
            _ => vec![0x7F, *payload.first().unwrap_or(&0x00), 0x11],
        };

        Ok(resp)
    }
}

impl Transport for Ms45SimTransport {
    fn name(&self) -> &'static str {
        "Ms45Sim"
    }

    fn request(&mut self, target: u8, payload: &[u8]) -> TResult<Vec<u8>> {
        let resp = self.handle_request(target, payload)?;
        self.traffic.push(SessionFrame {
            target,
            request_hex: encode_hex(payload),
            response_hex: encode_hex(&resp),
        });
        Ok(resp)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::protocol::audit::{
        read_audit_log, run_post_flash_reset, AdaptationRoutine, AuditContext, PostFlashResetPlan,
    };
    use crate::protocol::backup::{save_immutable_backup, verify_backup, BackupInput};
    use crate::protocol::fingerprint::{fingerprint_binary, read_dme_fingerprint, DmeVariant};
    use crate::protocol::safety::{
        build_confirmation_phrase, evaluate_pre_flash_safety, FlashSafetyPolicy,
    };
    use crate::protocol::security::{
        algo, request_seed, unlock_with_session_and_fn, SeedResponse, Unlock,
    };
    use crate::protocol::{
        ecu_reset, read_dtcs, read_memory_range, request_download, request_transfer_exit,
        transfer_data,
    };
    use std::fs;
    use std::path::PathBuf;
    use std::sync::atomic::{AtomicU64, Ordering};

    static TMP_SEQ: AtomicU64 = AtomicU64::new(1);

    fn temp_dir(tag: &str) -> PathBuf {
        let n = TMP_SEQ.fetch_add(1, Ordering::Relaxed);
        let dir = std::env::temp_dir().join(format!(
            "beemuu_ms45sim_{tag}_{}_{n}",
            std::process::id()
        ));
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn e2e_ms450_fingerprint_dump_vault_and_safety_interlocks() {
        let dir = temp_dir("e2e_read_safety");
        let mut sim = Ms45SimTransport::z4_25i_ms450();

        // 1. Fingerprint DME
        let fp = read_dme_fingerprint(&mut sim, ms45::DME_ADDRESS).unwrap();
        assert_eq!(fp.variant, DmeVariant::Ms450);
        assert_eq!(fp.hw_number.as_deref(), Some("7548769"));
        assert_eq!(fp.zb_number.as_deref(), Some("7561504"));
        assert_eq!(fp.vin.as_deref(), Some("4USBT33525L000001"));
        assert!(fp.warnings.is_empty());

        // 2. Chunked KWP 0x23 dump -> immutable SHA-256 vault
        let dumped = read_memory_range(&mut sim, ms45::DME_ADDRESS, 0x080000, 4096, 128).unwrap();
        assert_eq!(dumped.len(), 4096);
        let bin_fp = fingerprint_binary(&dumped);
        assert_eq!(bin_fp.variant, DmeVariant::Ms450);

        let rec = save_immutable_backup(
            &dir,
            BackupInput {
                vin: fp.vin.clone(),
                ecu_address: ms45::DME_ADDRESS,
                label: "z4_25i_stock_4k".to_string(),
                start_addr: 0x080000,
                is_stock: true,
                explicit_id: Some("z4_stock_sim".to_string()),
            },
            &dumped,
        )
        .unwrap();
        assert!(verify_backup(&dir, &rec.id).unwrap().valid);

        // 3. Pre-flash safety interlocks pass with confirmation phrase
        let phrase = build_confirmation_phrase(ms45::DME_ADDRESS, Some(&rec.id));
        let safety = evaluate_pre_flash_safety(
            &mut sim,
            ms45::DME_ADDRESS,
            &dir,
            &FlashSafetyPolicy::default(),
            Some(&phrase),
        );
        assert!(safety.ready_to_flash, "blockers: {:?}", safety.blockers);
        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn e2e_programming_session_security_access_and_lockout() {
        let mut sim = Ms45SimTransport::z4_25i_ms450();
        let good_key = algo::xor_u32(sim.key_xor_mask());
        let bad_key = algo::xor_u32(0x0000_0001);

        // RequestDownload fails before programming session / unlock
        assert!(request_download(&mut sim, ms45::DME_ADDRESS, 0x080000, 256, 0x00).is_err());

        // Enter programming session + unlock level 0x03/0x04
        let res = unlock_with_session_and_fn(
            &mut sim,
            ms45::DME_ADDRESS,
            ms45::SESSION_PROGRAMMING,
            ms45::LEVEL_PROGRAMMING,
            &*good_key,
        )
        .unwrap();
        assert_eq!(res, Unlock::Granted);
        assert_eq!(
            request_seed(&mut sim, ms45::DME_ADDRESS, ms45::LEVEL_PROGRAMMING).unwrap(),
            SeedResponse::AlreadyUnlocked
        );

        // Fresh simulator: 3 bad keys trigger NRC 0x36 lockout
        let mut sim2 = Ms45SimTransport::z4_25i_ms450();
        let e1 = unlock_with_session_and_fn(
            &mut sim2,
            ms45::DME_ADDRESS,
            ms45::SESSION_PROGRAMMING,
            ms45::LEVEL_PROGRAMMING,
            &*bad_key,
        )
        .unwrap_err();
        assert_eq!(e1.nrc, Some(0x35));
        let e2 = unlock_with_session_and_fn(
            &mut sim2,
            ms45::DME_ADDRESS,
            ms45::SESSION_PROGRAMMING,
            ms45::LEVEL_PROGRAMMING,
            &*bad_key,
        )
        .unwrap_err();
        assert_eq!(e2.nrc, Some(0x35));
        let e3 = unlock_with_session_and_fn(
            &mut sim2,
            ms45::DME_ADDRESS,
            ms45::SESSION_PROGRAMMING,
            ms45::LEVEL_PROGRAMMING,
            &*bad_key,
        )
        .unwrap_err();
        assert_eq!(e3.nrc, Some(0x36));
    }

    #[test]
    fn e2e_flash_state_machine_and_post_flash_audit() {
        let dir = temp_dir("e2e_flash_audit");
        let audit_path = dir.join("flash-audit.jsonl");
        let mut sim = Ms45SimTransport::z4_25i_ms450();
        let key_fn = algo::xor_u32(sim.key_xor_mask());

        assert_eq!(read_dtcs(&mut sim, ms45::DME_ADDRESS).unwrap().len(), 2);

        unlock_with_session_and_fn(
            &mut sim,
            ms45::DME_ADDRESS,
            ms45::SESSION_PROGRAMMING,
            ms45::LEVEL_PROGRAMMING,
            &*key_fn,
        )
        .unwrap();
        let max_blk = request_download(&mut sim, ms45::DME_ADDRESS, 0x080000, 256, 0x00).unwrap();
        assert_eq!(max_blk, 128);
        transfer_data(&mut sim, ms45::DME_ADDRESS, 1, &[0xAA; 128]).unwrap();
        transfer_data(&mut sim, ms45::DME_ADDRESS, 2, &[0xBB; 128]).unwrap();
        request_transfer_exit(&mut sim, ms45::DME_ADDRESS).unwrap();
        assert_eq!(sim.written_bytes, 256);
        ecu_reset(&mut sim, ms45::DME_ADDRESS, 0x01).unwrap();

        let entry = run_post_flash_reset(
            &mut sim,
            ms45::DME_ADDRESS,
            &audit_path,
            &PostFlashResetPlan {
                clear_dtcs: true,
                routines: vec![AdaptationRoutine {
                    id: "sim_fuel_adapt".to_string(),
                    label: "Sim fuel adaptation reset".to_string(),
                    sub_function: 0x01,
                    routine_id: 0x0203,
                    verified: false,
                }],
                dry_run: false,
            },
            AuditContext {
                vin: Some("4USBT33525L000001".to_string()),
                zb_number: Some("7561504".to_string()),
                dme_variant: Some("MS45.0".to_string()),
                operation: "partial_flash_sim".to_string(),
                battery_voltage_v: Some(13.4),
                ..Default::default()
            },
        )
        .unwrap();

        assert_eq!(entry.outcome, "success");
        assert!(read_dtcs(&mut sim, ms45::DME_ADDRESS).unwrap().is_empty());
        assert_eq!(read_audit_log(&audit_path).unwrap().len(), 1);
        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn e2e_session_fixture_json_roundtrip_and_replay() {
        let mut sim = Ms45SimTransport::z4_25i_ms450();
        let fp1 = read_dme_fingerprint(&mut sim, ms45::DME_ADDRESS).unwrap();

        let fixture = sim.export_fixture("z4_25i_ident", "Recorded MS45.0 fingerprint session");
        let json = fixture.to_json().unwrap();
        let reloaded = SessionFixture::from_json(&json).unwrap();
        assert_eq!(reloaded, fixture);

        let mut replay = ReplayTransport::from_fixture(&reloaded).unwrap();
        let fp2 = read_dme_fingerprint(&mut replay, ms45::DME_ADDRESS).unwrap();
        assert_eq!(fp1, fp2);
        assert_eq!(replay.remaining(), 0);
    }

    #[test]
    fn e2e_safety_blocks_when_voltage_drops_or_engine_running() {
        let dir = temp_dir("e2e_safety_block");
        let mut sim = Ms45SimTransport::z4_25i_ms450();
        sim.voltage_mv = 11_800;
        sim.rpm = 800;

        let rep = evaluate_pre_flash_safety(
            &mut sim,
            ms45::DME_ADDRESS,
            &dir,
            &FlashSafetyPolicy::default(),
            None,
        );
        assert!(!rep.ready_to_flash);
        assert!(rep.checks.iter().any(|c| c.id == "battery_voltage" && !c.passed));
        assert!(rep.checks.iter().any(|c| c.id == "engine_off" && !c.passed));
        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn z4_sim_answers_all_m54_obd2_mode01_pids() {
        let mut sim = Ms45SimTransport::z4_25i_ms450();
        let expected: &[(u8, usize)] = &[
            (0x04, 3),
            (0x05, 3),
            (0x06, 3),
            (0x07, 3),
            (0x08, 3),
            (0x09, 3),
            (0x0C, 4),
            (0x0D, 3),
            (0x0E, 3),
            (0x0F, 3),
            (0x10, 4),
            (0x11, 3),
            (0x1F, 4),
            (0x2E, 3),
            (0x42, 4),
            (0x46, 3),
            (0x5C, 3),
        ];
        for &(pid, min_len) in expected {
            let resp = sim.request(ms45::DME_ADDRESS, &[0x01, pid]).unwrap();
            assert_eq!(resp[0], 0x41, "PID 0x{pid:02X} should return positive 0x41");
            assert_eq!(resp[1], pid, "PID 0x{pid:02X} echo mismatch");
            assert_eq!(resp.len(), min_len, "PID 0x{pid:02X} length mismatch");
        }
    }
}
