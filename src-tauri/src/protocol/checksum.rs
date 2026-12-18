//! Pure-Rust Siemens MS45 checksum & signature verification/recalculation engine
//! (Milestone 6 — offline-ready).
//!
//! Because Siemens MS45.0 / MS45.1 binaries span multiple MPC555/MPC556 OSID
//! families (`456N0B`/`BN00`, `456M0B`/`BM00`, `456L0B`, `457xx`, 128 KB partial
//! vs. 1 MB full flash) with OSID-specific checksum tables and RSA signature
//! regions, this module separates:
//! - **Verified math primitives**: parameterized CRC-16, CRC-32, and big/little-
//!   endian 16/32-bit additive & complement word sums (zero external crates).
//! - **Declarative JSON [`ChecksumLayout`] profiles**: define exact byte ranges,
//!   exclusion (`skip_ranges`) windows, storage offsets, and per-zone `verified`
//!   flags so bench-verified OSID layouts can be loaded without recompiling.
//! - **Strict safety gating**: [`ChecksumReport::flash_approved`] is only `true`
//!   when every zone passes, every zone is marked `verified = true`, and
//!   `demo_only == false`. No unverified OEM RSA bypass bytes are bundled.

use serde::{Deserialize, Serialize};
use std::ops::Range;

use super::backup::sha256_hex;

/// Byte order used when reading/writing multi-byte checksum values and words.
/// MPC555/MPC556 (PowerPC) in Siemens MS45 is big-endian.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Endianness {
    Big,
    Little,
}

impl Default for Endianness {
    fn default() -> Self {
        Endianness::Big
    }
}

/// Parameterized 16-bit CRC specification.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct Crc16Spec {
    pub poly: u16,
    pub init: u16,
    pub ref_in: bool,
    pub ref_out: bool,
    pub xor_out: u16,
}

impl Crc16Spec {
    pub const CCITT_FALSE: Self = Self {
        poly: 0x1021,
        init: 0xFFFF,
        ref_in: false,
        ref_out: false,
        xor_out: 0x0000,
    };

    pub const XMODEM: Self = Self {
        poly: 0x1021,
        init: 0x0000,
        ref_in: false,
        ref_out: false,
        xor_out: 0x0000,
    };

    pub const MODBUS: Self = Self {
        poly: 0x8005,
        init: 0xFFFF,
        ref_in: true,
        ref_out: true,
        xor_out: 0x0000,
    };
}

/// Parameterized 32-bit CRC specification.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct Crc32Spec {
    pub poly: u32,
    pub init: u32,
    pub ref_in: bool,
    pub ref_out: bool,
    pub xor_out: u32,
}

impl Crc32Spec {
    /// Standard IEEE 802.3 / ISO-HDLC / Ethernet CRC-32.
    pub const ISO_HDLC: Self = Self {
        poly: 0x04C1_1DB7,
        init: 0xFFFF_FFFF,
        ref_in: true,
        ref_out: true,
        xor_out: 0xFFFF_FFFF,
    };

    /// Non-reflected big-endian CRC-32/MPEG-2 (common on PowerPC / MPC5xx ECUs).
    pub const MPEG2: Self = Self {
        poly: 0x04C1_1DB7,
        init: 0xFFFF_FFFF,
        ref_in: false,
        ref_out: false,
        xor_out: 0x0000_0000,
    };
}

/// Supported checksum algorithms for MS45 calibration and program zones.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum ChecksumAlgo {
    Crc16(Crc16Spec),
    Crc32(Crc32Spec),
    /// Wrapping 16-bit sum of 16-bit words (`invert = true` applies bitwise NOT).
    Sum16 { invert: bool },
    /// Wrapping 32-bit sum of 32-bit words (`twos_complement = true` negates).
    Sum32 { twos_complement: bool },
}

impl ChecksumAlgo {
    pub fn width_bytes(self) -> usize {
        match self {
            ChecksumAlgo::Crc16(_) | ChecksumAlgo::Sum16 { .. } => 2,
            ChecksumAlgo::Crc32(_) | ChecksumAlgo::Sum32 { .. } => 4,
        }
    }
}

/// Exclusive byte range `[start, end)` excluded from a zone's checksum calculation
/// (for example, the stored checksum bytes themselves when located inside the block).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ByteRange {
    pub start: usize,
    pub end: usize,
}

/// One checksum-protected block inside an MS45 binary.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ChecksumZone {
    pub id: String,
    pub label: String,
    pub start_offset: usize,
    pub end_offset: usize,
    pub store_offset: usize,
    pub algorithm: ChecksumAlgo,
    #[serde(default)]
    pub endianness: Endianness,
    #[serde(default)]
    pub skip_ranges: Vec<ByteRange>,
    /// True only once bench-verified against a real stock binary for this OSID.
    #[serde(default)]
    pub verified: bool,
}

/// Optional read-only descriptor for an RSA / cryptographic signature block.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SignatureZone {
    pub id: String,
    pub label: String,
    pub start_offset: usize,
    pub length: usize,
}

/// Declarative checksum & signature layout for a specific MS45 binary format/OSID.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ChecksumLayout {
    pub id: String,
    pub label: String,
    pub osid_family: String,
    pub expected_size_bytes: usize,
    /// When `true`, this layout is strictly for offline demo/testing and will
    /// never set [`ChecksumReport::flash_approved`] to `true`.
    #[serde(default)]
    pub demo_only: bool,
    pub zones: Vec<ChecksumZone>,
    #[serde(default)]
    pub signatures: Vec<SignatureZone>,
}

impl ChecksumLayout {
    pub fn to_json(&self) -> Result<String, String> {
        serde_json::to_string_pretty(self)
            .map_err(|e| format!("Failed to serialize checksum layout: {e}"))
    }

    pub fn from_json(raw: &str) -> Result<Self, String> {
        serde_json::from_str(raw)
            .map_err(|e| format!("Failed to parse checksum layout JSON: {e}"))
    }
}

/// Verification result for a single [`ChecksumZone`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ZoneCheckResult {
    pub id: String,
    pub label: String,
    pub store_offset: usize,
    pub expected_hex: String,
    pub stored_hex: String,
    pub valid: bool,
    pub verified: bool,
}

/// Read-only inspection result for a [`SignatureZone`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SignatureCheckResult {
    pub id: String,
    pub label: String,
    pub start_offset: usize,
    pub length: usize,
    pub all_erased_ff: bool,
    pub all_zero: bool,
    pub sha256: String,
}

/// Full verification report for a binary evaluated against a [`ChecksumLayout`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ChecksumReport {
    pub layout_id: String,
    pub layout_label: String,
    pub binary_size_bytes: usize,
    pub binary_sha256: String,
    pub all_valid: bool,
    pub all_verified: bool,
    pub demo_only: bool,
    /// True only when `all_valid && all_verified && !demo_only`.
    pub flash_approved: bool,
    pub zones: Vec<ZoneCheckResult>,
    pub signatures: Vec<SignatureCheckResult>,
    pub warnings: Vec<String>,
}

/// Result returned after non-destructively recalculating checksums into an output file.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RecalcFileResult {
    pub input_path: String,
    pub output_path: String,
    pub pre_sha256: String,
    pub post_sha256: String,
    pub zones_updated: usize,
    pub report: ChecksumReport,
}

/// Compute parameterized CRC-16 over `data`.
pub fn crc16(data: &[u8], spec: Crc16Spec) -> u16 {
    let mut crc = spec.init;
    for &raw_byte in data {
        let byte = if spec.ref_in {
            raw_byte.reverse_bits()
        } else {
            raw_byte
        };
        crc ^= (byte as u16) << 8;
        for _ in 0..8 {
            if (crc & 0x8000) != 0 {
                crc = (crc << 1) ^ spec.poly;
            } else {
                crc <<= 1;
            }
        }
    }
    if spec.ref_out {
        crc = crc.reverse_bits();
    }
    crc ^ spec.xor_out
}

/// Compute parameterized CRC-32 over `data`.
pub fn crc32(data: &[u8], spec: Crc32Spec) -> u32 {
    let mut crc = spec.init;
    for &raw_byte in data {
        let byte = if spec.ref_in {
            raw_byte.reverse_bits()
        } else {
            raw_byte
        };
        crc ^= (byte as u32) << 24;
        for _ in 0..8 {
            if (crc & 0x8000_0000) != 0 {
                crc = (crc << 1) ^ spec.poly;
            } else {
                crc <<= 1;
            }
        }
    }
    if spec.ref_out {
        crc = crc.reverse_bits();
    }
    crc ^ spec.xor_out
}

/// Compute wrapping 16-bit word sum over `data` (ignores a trailing odd byte if any).
pub fn sum16(data: &[u8], endianness: Endianness, invert: bool) -> u16 {
    let mut acc: u16 = 0;
    for chunk in data.chunks_exact(2) {
        let word = match endianness {
            Endianness::Big => u16::from_be_bytes([chunk[0], chunk[1]]),
            Endianness::Little => u16::from_le_bytes([chunk[0], chunk[1]]),
        };
        acc = acc.wrapping_add(word);
    }
    if invert { !acc } else { acc }
}

/// Compute wrapping 32-bit word sum over `data` (ignores trailing <4 bytes if any).
pub fn sum32(data: &[u8], endianness: Endianness, twos_complement: bool) -> u32 {
    let mut acc: u32 = 0;
    for chunk in data.chunks_exact(4) {
        let word = match endianness {
            Endianness::Big => u32::from_be_bytes([chunk[0], chunk[1], chunk[2], chunk[3]]),
            Endianness::Little => u32::from_le_bytes([chunk[0], chunk[1], chunk[2], chunk[3]]),
        };
        acc = acc.wrapping_add(word);
    }
    if twos_complement {
        acc.wrapping_neg()
    } else {
        acc
    }
}

fn collect_zone_bytes(bin: &[u8], zone: &ChecksumZone) -> Result<Vec<u8>, String> {
    if zone.start_offset >= zone.end_offset || zone.end_offset > bin.len() {
        return Err(format!(
            "Zone '{}' range 0x{:X}..0x{:X} is out of bounds for binary length {}",
            zone.id,
            zone.start_offset,
            zone.end_offset,
            bin.len()
        ));
    }
    let width = zone.algorithm.width_bytes();
    if zone.store_offset + width > bin.len() {
        return Err(format!(
            "Zone '{}' store_offset 0x{:X}+{} exceeds binary length {}",
            zone.id,
            zone.store_offset,
            width,
            bin.len()
        ));
    }

    let mut skips: Vec<Range<usize>> = zone
        .skip_ranges
        .iter()
        .filter(|r| r.start < r.end)
        .map(|r| r.start..r.end)
        .collect();
    // Always exclude the stored checksum slot itself if it lies inside [start_offset, end_offset).
    let store_range = zone.store_offset..(zone.store_offset + width);
    if store_range.start < zone.end_offset && store_range.end > zone.start_offset {
        skips.push(store_range);
    }

    if skips.is_empty() {
        return Ok(bin[zone.start_offset..zone.end_offset].to_vec());
    }

    let mut out = Vec::with_capacity(zone.end_offset - zone.start_offset);
    for idx in zone.start_offset..zone.end_offset {
        if !skips.iter().any(|r| r.contains(&idx)) {
            out.push(bin[idx]);
        }
    }
    Ok(out)
}

fn encode_value(val: u32, width: usize, endianness: Endianness) -> Vec<u8> {
    match (width, endianness) {
        (2, Endianness::Big) => (val as u16).to_be_bytes().to_vec(),
        (2, Endianness::Little) => (val as u16).to_le_bytes().to_vec(),
        (_, Endianness::Big) => val.to_be_bytes().to_vec(),
        (_, Endianness::Little) => val.to_le_bytes().to_vec(),
    }
}

fn hex_upper(bytes: &[u8]) -> String {
    let mut s = String::with_capacity(bytes.len() * 2);
    for b in bytes {
        use std::fmt::Write;
        let _ = write!(&mut s, "{b:02X}");
    }
    s
}

fn compute_zone_bytes(bin: &[u8], zone: &ChecksumZone) -> Result<Vec<u8>, String> {
    let payload = collect_zone_bytes(bin, zone)?;
    let val: u32 = match zone.algorithm {
        ChecksumAlgo::Crc16(spec) => crc16(&payload, spec) as u32,
        ChecksumAlgo::Crc32(spec) => crc32(&payload, spec),
        ChecksumAlgo::Sum16 { invert } => sum16(&payload, zone.endianness, invert) as u32,
        ChecksumAlgo::Sum32 { twos_complement } => {
            sum32(&payload, zone.endianness, twos_complement)
        }
    };
    Ok(encode_value(val, zone.algorithm.width_bytes(), zone.endianness))
}

/// Built-in offline demo layout for a 128 KB MS45.0 partial calibration image.
///
/// Marked `demo_only: true` and `verified: false` so it can exercise the full
/// verify/recalculate pipeline offline without ever approving a live flash.
pub fn ms45_demo_partial_128k_layout() -> ChecksumLayout {
    ChecksumLayout {
        id: "ms45_demo_partial_128k".to_string(),
        label: "MS45.0 128 KB Partial Calibration (Offline Demo Layout)".to_string(),
        osid_family: "DEMO_MS450_128K".to_string(),
        expected_size_bytes: 131_072,
        demo_only: true,
        zones: vec![
            ChecksumZone {
                id: "cal_header_crc16".to_string(),
                label: "Calibration Header CRC-16/CCITT-FALSE".to_string(),
                start_offset: 0x0000,
                end_offset: 0x0200,
                store_offset: 0x01FE,
                algorithm: ChecksumAlgo::Crc16(Crc16Spec::CCITT_FALSE),
                endianness: Endianness::Big,
                skip_ranges: vec![],
                verified: false,
            },
            ChecksumZone {
                id: "cal_tables_crc32".to_string(),
                label: "Calibration Tables CRC-32/MPEG-2".to_string(),
                start_offset: 0x0200,
                end_offset: 0x1_FFFC,
                store_offset: 0x1_FFFC,
                algorithm: ChecksumAlgo::Crc32(Crc32Spec::MPEG2),
                endianness: Endianness::Big,
                skip_ranges: vec![],
                verified: false,
            },
        ],
        signatures: vec![SignatureZone {
            id: "demo_rsa_slot".to_string(),
            label: "Demo Signature Slot (Read-Only Inspection)".to_string(),
            start_offset: 0x1_FF00,
            length: 128,
        }],
    }
}

/// Verify all checksum zones and inspect any signature slots in `bin`.
pub fn verify_layout(bin: &[u8], layout: &ChecksumLayout) -> Result<ChecksumReport, String> {
    if bin.len() != layout.expected_size_bytes {
        return Err(format!(
            "Binary size mismatch for layout '{}': expected {} bytes, got {} bytes",
            layout.id,
            layout.expected_size_bytes,
            bin.len()
        ));
    }

    let mut zone_results = Vec::with_capacity(layout.zones.len());
    let mut all_valid = true;
    let mut all_verified = !layout.zones.is_empty();

    for zone in &layout.zones {
        let expected = compute_zone_bytes(bin, zone)?;
        let width = zone.algorithm.width_bytes();
        let stored = &bin[zone.store_offset..zone.store_offset + width];
        let valid = stored == expected.as_slice();
        if !valid {
            all_valid = false;
        }
        if !zone.verified {
            all_verified = false;
        }
        zone_results.push(ZoneCheckResult {
            id: zone.id.clone(),
            label: zone.label.clone(),
            store_offset: zone.store_offset,
            expected_hex: hex_upper(&expected),
            stored_hex: hex_upper(stored),
            valid,
            verified: zone.verified,
        });
    }

    let mut sig_results = Vec::with_capacity(layout.signatures.len());
    for sig in &layout.signatures {
        let end = sig
            .start_offset
            .checked_add(sig.length)
            .ok_or_else(|| format!("Signature '{}' offset overflow", sig.id))?;
        if end > bin.len() {
            return Err(format!(
                "Signature '{}' range 0x{:X}..0x{:X} exceeds binary length {}",
                sig.id,
                sig.start_offset,
                end,
                bin.len()
            ));
        }
        let slice = &bin[sig.start_offset..end];
        sig_results.push(SignatureCheckResult {
            id: sig.id.clone(),
            label: sig.label.clone(),
            start_offset: sig.start_offset,
            length: sig.length,
            all_erased_ff: slice.iter().all(|&b| b == 0xFF),
            all_zero: slice.iter().all(|&b| b == 0x00),
            sha256: sha256_hex(slice),
        });
    }

    let mut warnings = Vec::new();
    if layout.demo_only {
        warnings.push(
            "Demo checksum layout is active — do not flash a binary using an unverified demo layout."
                .to_string(),
        );
    }
    if !all_verified {
        warnings.push(
            "One or more checksum zones are not yet bench-verified for this OSID; flash approval is blocked."
                .to_string(),
        );
    }

    let flash_approved = all_valid && all_verified && !layout.demo_only;

    Ok(ChecksumReport {
        layout_id: layout.id.clone(),
        layout_label: layout.label.clone(),
        binary_size_bytes: bin.len(),
        binary_sha256: sha256_hex(bin),
        all_valid,
        all_verified,
        demo_only: layout.demo_only,
        flash_approved,
        zones: zone_results,
        signatures: sig_results,
        warnings,
    })
}

/// Recalculate and write all checksum zones in `bin` in-place, returning the
/// number of zones updated and the fresh verification report.
pub fn recalculate_layout(
    bin: &mut [u8],
    layout: &ChecksumLayout,
) -> Result<(usize, ChecksumReport), String> {
    if bin.len() != layout.expected_size_bytes {
        return Err(format!(
            "Binary size mismatch for layout '{}': expected {} bytes, got {} bytes",
            layout.id,
            layout.expected_size_bytes,
            bin.len()
        ));
    }

    let mut updated = 0usize;
    for zone in &layout.zones {
        let expected = compute_zone_bytes(bin, zone)?;
        let width = zone.algorithm.width_bytes();
        let slot = &mut bin[zone.store_offset..zone.store_offset + width];
        if slot != expected.as_slice() {
            slot.copy_from_slice(&expected);
            updated += 1;
        }
    }

    let report = verify_layout(bin, layout)?;
    Ok((updated, report))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn canonical_crc16_and_crc32_vectors_match_standards() {
        let v = b"123456789";
        assert_eq!(crc16(v, Crc16Spec::CCITT_FALSE), 0x29B1);
        assert_eq!(crc16(v, Crc16Spec::XMODEM), 0x31C3);
        assert_eq!(crc16(v, Crc16Spec::MODBUS), 0x4B37);
        assert_eq!(crc32(v, Crc32Spec::ISO_HDLC), 0xCBF4_3926);
        assert_eq!(crc32(v, Crc32Spec::MPEG2), 0x0376_E6E7);
    }

    #[test]
    fn additive_word_sums_handle_endianness_and_complements() {
        let data = [0x00, 0x01, 0x00, 0x02, 0x00, 0x03, 0x00, 0x04];
        assert_eq!(sum16(&data, Endianness::Big, false), 10);
        assert_eq!(sum16(&data, Endianness::Big, true), !10u16);
        assert_eq!(sum16(&[0x01, 0x00, 0x02, 0x00], Endianness::Little, false), 3);

        let w32 = [0x00, 0x00, 0x00, 0x10, 0x00, 0x00, 0x00, 0x20];
        assert_eq!(sum32(&w32, Endianness::Big, false), 0x30);
        assert_eq!(sum32(&w32, Endianness::Big, true), 0x30u32.wrapping_neg());
    }

    #[test]
    fn demo_layout_verify_edit_and_recalculate_roundtrip() {
        let layout = ms45_demo_partial_128k_layout();
        let mut bin = vec![0xFFu8; 131_072];
        bin[0x0040..0x004E].copy_from_slice(b"SIEMENS MS45.0");
        bin[0x1000] = 0x42;

        // Recalculate initial checksums
        let (updated, rep1) = recalculate_layout(&mut bin, &layout).unwrap();
        assert_eq!(updated, 2);
        assert!(rep1.all_valid);
        assert!(!rep1.flash_approved, "demo layout must never be flash_approved");
        assert_eq!(rep1.signatures.len(), 1);
        assert!(rep1.signatures[0].all_erased_ff);

        // Mutate a calibration byte -> verification must catch it
        bin[0x1000] ^= 0x01;
        let rep_bad = verify_layout(&bin, &layout).unwrap();
        assert!(!rep_bad.all_valid);
        assert!(rep_bad.zones[0].valid);
        assert!(!rep_bad.zones[1].valid);

        // Recalculate fixes only the affected zone
        let (updated2, rep_fixed) = recalculate_layout(&mut bin, &layout).unwrap();
        assert_eq!(updated2, 1);
        assert!(rep_fixed.all_valid);
    }

    #[test]
    fn verified_non_demo_layout_grants_flash_approval_and_excludes_skip_ranges() {
        let mut layout = ChecksumLayout {
            id: "bench_verified_osid".to_string(),
            label: "Bench-Verified OSID Test".to_string(),
            osid_family: "456N0B".to_string(),
            expected_size_bytes: 256,
            demo_only: false,
            zones: vec![ChecksumZone {
                id: "block_0".to_string(),
                label: "Block 0 CRC-32/MPEG-2".to_string(),
                start_offset: 0,
                end_offset: 256,
                store_offset: 128,
                algorithm: ChecksumAlgo::Crc32(Crc32Spec::MPEG2),
                endianness: Endianness::Big,
                skip_ranges: vec![ByteRange { start: 16, end: 24 }],
                verified: true,
            }],
            signatures: vec![],
        };

        let mut bin = vec![0xAAu8; 256];
        let (_, rep) = recalculate_layout(&mut bin, &layout).unwrap();
        assert!(rep.all_valid);
        assert!(rep.all_verified);
        assert!(rep.flash_approved);

        // Mutating inside skip_ranges must not invalidate checksum
        bin[18] = 0x55;
        assert!(verify_layout(&bin, &layout).unwrap().all_valid);

        // JSON round-trip preserves layout exactly
        let json = layout.to_json().unwrap();
        let reloaded = ChecksumLayout::from_json(&json).unwrap();
        assert_eq!(reloaded, layout);

        // Marking demo_only revokes flash_approved immediately
        layout.demo_only = true;
        assert!(!verify_layout(&bin, &layout).unwrap().flash_approved);
    }

    #[test]
    fn rejects_wrong_binary_size() {
        let layout = ms45_demo_partial_128k_layout();
        let err = verify_layout(&[0u8; 64], &layout).unwrap_err();
        assert!(err.contains("Binary size mismatch"));
    }
}
