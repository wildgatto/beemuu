//! MS45 Binary Format Normalizer (`1024 KB` Full ↔ `116 KB` MS4X Partial ↔
//! `128 KB` Partial), OSID detector, and 16-bit BDM byte-swap fixer
//! (Milestone 8 — offline-ready).
//!
//! Siemens MS45.0 / MS45.1 external flash (AM29BL802C) images appear in three
//! common layouts across K-Line flashers, RomRaider, TunerPro, and BDM tools:
//! - **1024 KB Full Flash (`1,048,576` B)**: complete external flash; calibration
//!   parameter region starts at `0x40000` (`0x40000..=0x5CF7F`, padded `0x5CFFF`).
//! - **116 KB MS4X Partial (`118,784` B padded / `118,656` B unpadded)**: exact
//!   `0x40000..0x5D000` parameter slice used by MS4X Wiki / RomRaider XDFs.
//! - **128 KB Partial (`131,072` B)**: `0x20000`-byte padded calibration dump.
//!
//! Some BDM / external EPROM programmers also store 16-bit words byte-swapped.
//! This module detects format, OSID family, variant, and byte-swap state, and
//! provides lossless extraction and splicing between partial and full binaries.

use serde::{Deserialize, Serialize};

use super::backup::sha256_hex;

pub const FULL_FLASH_SIZE: usize = 1_048_576; // 1024 KiB
pub const PARTIAL_128K_SIZE: usize = 131_072; // 128 KiB
pub const PARTIAL_116K_SIZE: usize = 118_784; // 0x1D000 (0x40000..=0x5CFFF)
pub const PARTIAL_116K_UNPADDED_SIZE: usize = 118_656; // 0x1CF80 (0x40000..=0x5CF7F)
pub const FULL_CAL_START_OFFSET: usize = 0x04_0000;

/// Detected Siemens MS45 binary container layout.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Ms45BinFormat {
    Full1024k,
    Partial128k,
    Partial116k,
    Partial116kUnpadded,
    Unknown,
}

impl Ms45BinFormat {
    pub fn from_size(len: usize) -> Self {
        match len {
            FULL_FLASH_SIZE => Ms45BinFormat::Full1024k,
            PARTIAL_128K_SIZE => Ms45BinFormat::Partial128k,
            PARTIAL_116K_SIZE => Ms45BinFormat::Partial116k,
            PARTIAL_116K_UNPADDED_SIZE => Ms45BinFormat::Partial116kUnpadded,
            _ => Ms45BinFormat::Unknown,
        }
    }

    pub fn label(self) -> &'static str {
        match self {
            Ms45BinFormat::Full1024k => "MS45 Full Flash (1024 KB)",
            Ms45BinFormat::Partial128k => "MS45 Partial Calibration (128 KB)",
            Ms45BinFormat::Partial116k => "MS45 Partial Calibration (116 KB MS4X)",
            Ms45BinFormat::Partial116kUnpadded => "MS45 Partial Calibration (115.875 KB Unpadded)",
            Ms45BinFormat::Unknown => "Unknown Size",
        }
    }

    /// Suggested XDF base-offset adjustment when pairing a partial-relative XDF
    /// with this binary (`0x40000` for 1024 KB full reads, `0x0` for partials).
    pub fn cal_base_offset(self) -> Option<usize> {
        match self {
            Ms45BinFormat::Full1024k => Some(FULL_CAL_START_OFFSET),
            Ms45BinFormat::Partial128k
            | Ms45BinFormat::Partial116k
            | Ms45BinFormat::Partial116kUnpadded => Some(0),
            Ms45BinFormat::Unknown => None,
        }
    }
}

/// Complete offline inspection report for an MS45 `.bin` image.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Ms45BinInfo {
    pub size_bytes: usize,
    pub format: Ms45BinFormat,
    pub format_label: String,
    pub was_byte_swapped: bool,
    pub variant: String,
    pub osid: Option<String>,
    pub siemens_id: Option<String>,
    pub cal_base_offset: Option<usize>,
    pub sha256: String,
    pub warnings: Vec<String>,
}

/// Swap every adjacent pair of bytes (`[a, b]` -> `[b, a]`). Preserves a
/// trailing odd byte if length is odd.
pub fn swap_u16_words(bytes: &[u8]) -> Vec<u8> {
    let mut out = Vec::with_capacity(bytes.len());
    let mut chunks = bytes.chunks_exact(2);
    for pair in &mut chunks {
        out.push(pair[1]);
        out.push(pair[0]);
    }
    out.extend_from_slice(chunks.remainder());
    out
}

fn ascii_upper(bytes: &[u8]) -> String {
    bytes
        .iter()
        .map(|&b| {
            if b.is_ascii_graphic() || b == b' ' {
                (b as char).to_ascii_uppercase()
            } else {
                ' '
            }
        })
        .collect()
}

fn count_ms45_markers(ascii: &str) -> usize {
    const MARKERS: &[&str] = &[
        "SIEMENS", "MS45.0", "MS45.1", "MS45", "5WK93", "4560BN00", "4560BO00", "4570LO00",
        "457LO02S", "456N0B", "456M0B", "456L0B",
    ];
    MARKERS.iter().filter(|m| ascii.contains(*m)).count()
}

/// Returns `true` if `bytes` appears to be a 16-bit byte-swapped MS45 BDM read.
pub fn detect_byte_swap(bytes: &[u8]) -> bool {
    let raw_hits = count_ms45_markers(&ascii_upper(bytes));
    if raw_hits > 0 {
        return false;
    }
    let swapped = swap_u16_words(bytes);
    count_ms45_markers(&ascii_upper(&swapped)) > 0
}

/// Return canonical big-endian MS45 bytes and whether a 16-bit byte swap was applied.
pub fn normalize_endianness(bytes: &[u8]) -> (Vec<u8>, bool) {
    if detect_byte_swap(bytes) {
        (swap_u16_words(bytes), true)
    } else {
        (bytes.to_vec(), false)
    }
}

/// Extract a known MS45 OSID token (e.g. `4560BN00`, `4560BO00`, `4570LO00`,
/// `457LO02S`, `456N0B`) from an uppercase ASCII view of the binary.
pub fn extract_osid(ascii: &str) -> Option<String> {
    const KNOWN_OSIDS: &[&str] = &[
        "4560BN00", "4560BO00", "4570LO00", "457LO02S", "456N0B", "456M0B", "456L0B", "456L3B",
    ];
    for &known in KNOWN_OSIDS {
        if ascii.contains(known) {
            return Some(known.to_string());
        }
    }
    // Generic 8-char MS45 OSID token fallback: starts with "456" or "457", alphanumeric.
    for tok in ascii.split(|c: char| !c.is_ascii_alphanumeric()) {
        if (tok.starts_with("456") || tok.starts_with("457"))
            && tok.len() >= 6
            && tok.len() <= 8
            && tok.chars().any(|c| c.is_ascii_alphabetic())
        {
            return Some(tok.to_string());
        }
    }
    None
}

fn extract_siemens_5wk(ascii: &str) -> Option<String> {
    let idx = ascii.find("5WK")?;
    let tok: String = ascii[idx..]
        .chars()
        .take_while(|c| c.is_ascii_alphanumeric())
        .collect();
    if tok.len() >= 7 {
        Some(tok)
    } else {
        None
    }
}

/// Inspect an MS45 binary buffer without modifying it.
pub fn inspect_ms45_binary(bytes: &[u8]) -> Ms45BinInfo {
    let format = Ms45BinFormat::from_size(bytes.len());
    let (canonical, was_byte_swapped) = normalize_endianness(bytes);
    let ascii = ascii_upper(&canonical);
    let osid = extract_osid(&ascii);
    let siemens_id = extract_siemens_5wk(&ascii);

    let variant = if ascii.contains("MS45.1")
        || ascii.contains("MS451")
        || osid.as_deref().map(|o| o.starts_with("457")).unwrap_or(false)
    {
        "MS45.1".to_string()
    } else if ascii.contains("MS45.0")
        || ascii.contains("MS450")
        || osid.as_deref().map(|o| o.starts_with("456")).unwrap_or(false)
    {
        "MS45.0".to_string()
    } else if ascii.contains("MS45") {
        "MS45 (Unspecified .0/.1)".to_string()
    } else {
        "Unknown".to_string()
    };

    let mut warnings = Vec::new();
    if was_byte_swapped {
        warnings.push(
            "16-bit byte-swapped BDM layout detected — normalize endianness before editing or checksum verification."
                .to_string(),
        );
    }
    if format == Ms45BinFormat::Unknown {
        warnings.push(format!(
            "Unexpected binary size ({} B); expected 1048576 B (full), 131072 B (128 KB), or 118784 B (116 KB MS4X).",
            bytes.len()
        ));
    }
    if variant == "MS45.1" {
        warnings.push(
            "MS45.1 (wideband O2) binary detected — do not flash onto an MS45.0 narrowband Z4 DME."
                .to_string(),
        );
    }

    Ms45BinInfo {
        size_bytes: bytes.len(),
        format,
        format_label: format.label().to_string(),
        was_byte_swapped,
        variant,
        osid,
        siemens_id,
        cal_base_offset: format.cal_base_offset(),
        sha256: sha256_hex(bytes),
        warnings,
    }
}

/// Extract a canonical 116 KB (`0x1D000`) MS4X partial calibration slice from a
/// 1024 KB full flash, 128 KB partial, or 116 KB (padded/unpadded) partial.
pub fn extract_partial_116k(bytes: &[u8]) -> Result<Vec<u8>, String> {
    let (canon, _) = normalize_endianness(bytes);
    match Ms45BinFormat::from_size(canon.len()) {
        Ms45BinFormat::Full1024k => Ok(
            canon[FULL_CAL_START_OFFSET..FULL_CAL_START_OFFSET + PARTIAL_116K_SIZE].to_vec(),
        ),
        Ms45BinFormat::Partial128k => Ok(canon[..PARTIAL_116K_SIZE].to_vec()),
        Ms45BinFormat::Partial116k => Ok(canon),
        Ms45BinFormat::Partial116kUnpadded => {
            let mut out = Vec::with_capacity(PARTIAL_116K_SIZE);
            out.extend_from_slice(&canon);
            out.resize(PARTIAL_116K_SIZE, 0xFF);
            Ok(out)
        }
        Ms45BinFormat::Unknown => Err(format!(
            "Cannot extract 116 KB partial from unsupported binary size {} B",
            canon.len()
        )),
    }
}

/// Extract a canonical 128 KB (`0x20000`) partial calibration slice from a
/// 1024 KB full flash, 128 KB partial, or 116 KB partial (0xFF-padded to 128 KB).
pub fn extract_partial_128k(bytes: &[u8]) -> Result<Vec<u8>, String> {
    let (canon, _) = normalize_endianness(bytes);
    match Ms45BinFormat::from_size(canon.len()) {
        Ms45BinFormat::Full1024k => Ok(
            canon[FULL_CAL_START_OFFSET..FULL_CAL_START_OFFSET + PARTIAL_128K_SIZE].to_vec(),
        ),
        Ms45BinFormat::Partial128k => Ok(canon),
        Ms45BinFormat::Partial116k | Ms45BinFormat::Partial116kUnpadded => {
            let mut out = Vec::with_capacity(PARTIAL_128K_SIZE);
            out.extend_from_slice(&canon);
            out.resize(PARTIAL_128K_SIZE, 0xFF);
            Ok(out)
        }
        Ms45BinFormat::Unknown => Err(format!(
            "Cannot extract 128 KB partial from unsupported binary size {} B",
            canon.len()
        )),
    }
}

/// Splice an edited 116 KB or 128 KB partial calibration binary back into a
/// 1024 KB stock full flash at `0x40000`, leaving bootloader and program areas
/// byte-for-byte untouched.
pub fn splice_partial_into_full(full: &[u8], partial: &[u8]) -> Result<Vec<u8>, String> {
    let (mut full_canon, _) = normalize_endianness(full);
    if full_canon.len() != FULL_FLASH_SIZE {
        return Err(format!(
            "Base full flash must be {FULL_FLASH_SIZE} B (got {} B)",
            full_canon.len()
        ));
    }
    let (part_canon, _) = normalize_endianness(partial);
    match Ms45BinFormat::from_size(part_canon.len()) {
        Ms45BinFormat::Partial116k
        | Ms45BinFormat::Partial116kUnpadded
        | Ms45BinFormat::Partial128k => {
            let end = FULL_CAL_START_OFFSET + part_canon.len();
            full_canon[FULL_CAL_START_OFFSET..end].copy_from_slice(&part_canon);
            Ok(full_canon)
        }
        _ => Err(format!(
            "Partial calibration must be 116 KB or 128 KB (got {} B)",
            part_canon.len()
        )),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn inspects_full_116k_and_128k_ms450_and_ms451_formats() {
        let mut full = vec![0xFFu8; FULL_FLASH_SIZE];
        full[FULL_CAL_START_OFFSET + 0x40..FULL_CAL_START_OFFSET + 0x40 + 31]
            .copy_from_slice(b"SIEMENS MS45.0 5WK93022 4560BN00"[..31].as_ref());
        // Include full 4560BN00 cleanly
        let tag = b"SIEMENS MS45.0 5WK93022 4560BN00";
        full[FULL_CAL_START_OFFSET + 0x40..FULL_CAL_START_OFFSET + 0x40 + tag.len()]
            .copy_from_slice(tag);

        let info = inspect_ms45_binary(&full);
        assert_eq!(info.format, Ms45BinFormat::Full1024k);
        assert_eq!(info.variant, "MS45.0");
        assert_eq!(info.osid.as_deref(), Some("4560BN00"));
        assert_eq!(info.siemens_id.as_deref(), Some("5WK93022"));
        assert_eq!(info.cal_base_offset, Some(0x4_0000));
        assert!(!info.was_byte_swapped);
        assert!(info.warnings.is_empty());

        let mut p116 = vec![0xFFu8; PARTIAL_116K_SIZE];
        let tag51 = b"SIEMENS MS45.1 4570LO00";
        p116[0x20..0x20 + tag51.len()].copy_from_slice(tag51);
        let info51 = inspect_ms45_binary(&p116);
        assert_eq!(info51.format, Ms45BinFormat::Partial116k);
        assert_eq!(info51.variant, "MS45.1");
        assert_eq!(info51.osid.as_deref(), Some("4570LO00"));
        assert_eq!(info51.cal_base_offset, Some(0));
        assert!(!info51.warnings.is_empty());
    }

    #[test]
    fn detects_and_normalizes_16bit_byte_swapped_bdm_read() {
        let mut raw = vec![0xFFu8; PARTIAL_128K_SIZE];
        let tag = b"SIEMENS MS45.0 4560BO00 ";
        raw[0x100..0x100 + tag.len()].copy_from_slice(tag);
        let swapped = swap_u16_words(&raw);

        assert!(detect_byte_swap(&swapped));
        let info = inspect_ms45_binary(&swapped);
        assert!(info.was_byte_swapped);
        assert_eq!(info.osid.as_deref(), Some("4560BO00"));
        assert_eq!(info.variant, "MS45.0");
        assert!(info.warnings.iter().any(|w| w.contains("byte-swapped")));

        let (norm, did_swap) = normalize_endianness(&swapped);
        assert!(did_swap);
        assert_eq!(norm, raw);
    }

    #[test]
    fn extract_and_splice_partial_preserves_bootloader_and_program_bytes() {
        let mut full = vec![0xAAu8; FULL_FLASH_SIZE];
        full[0x0010] = 0xDE; // bootloader byte
        full[0x8_0000] = 0xAD; // upper program byte
        full[FULL_CAL_START_OFFSET + 0x123] = 0x11;

        let mut p116 = extract_partial_116k(&full).unwrap();
        assert_eq!(p116.len(), PARTIAL_116K_SIZE);
        assert_eq!(p116[0x123], 0x11);

        // Edit one calibration byte and splice back into full flash
        p116[0x123] = 0x99;
        let rebuilt = splice_partial_into_full(&full, &p116).unwrap();
        assert_eq!(rebuilt.len(), FULL_FLASH_SIZE);
        assert_eq!(rebuilt[0x0010], 0xDE);
        assert_eq!(rebuilt[0x8_0000], 0xAD);
        assert_eq!(rebuilt[FULL_CAL_START_OFFSET + 0x123], 0x99);

        // 128 KB extraction pads 116 KB cleanly with 0xFF
        let p128 = extract_partial_128k(&p116).unwrap();
        assert_eq!(p128.len(), PARTIAL_128K_SIZE);
        assert_eq!(p128[0x123], 0x99);
        assert_eq!(p128[PARTIAL_128K_SIZE - 1], 0xFF);
    }

    #[test]
    fn rejects_invalid_sizes_on_extract_and_splice() {
        assert!(extract_partial_116k(&[0u8; 64]).is_err());
        assert!(extract_partial_128k(&[0u8; 64]).is_err());
        assert!(splice_partial_into_full(&[0u8; 64], &[0u8; PARTIAL_116K_SIZE]).is_err());
        assert!(splice_partial_into_full(&[0u8; FULL_FLASH_SIZE], &[0u8; 64]).is_err());
    }
}
