//! BMW SP-Daten `.0PA` (Program) & `.0DA` (Data/Calibration) → Flat `.bin`
//! Converter (Milestone 8 — offline-ready).
//!
//! BMW WinKFP / SP-Daten flash containers use an extended Intel-HEX dialect
//! wrapped with `$` / `;$` metadata directives (such as `$REFERENZ`, `;$CVN`,
//! `$CHECKSUMME`, `$SIGNATUR`, `$DATUM`, `$VERSION`) and occasional BMW-specific
//! Intel-HEX record types (e.g., `0x10`) that trip up generic HEX-to-BIN tools.
//!
//! This module parses `.0PA` and `.0DA` files in pure Rust with strict
//! per-record Intel-HEX checksum validation, merges one or more files (such as
//! a matched `.0PA` + `.0DA` pair) into a flat `0xFF`-filled binary image
//! (`1024 KB` MS45 full flash, `116 KB` MS4X partial, `128 KB` partial, or
//! generic `raw_span` for EGS/other ECUs), and automatically inspects the
//! resulting image with [`super::ms45_bin::inspect_ms45_binary`].

use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};

use super::backup::sha256_hex;
use super::ms45_bin::{
    inspect_ms45_binary, Ms45BinFormat, Ms45BinInfo, FULL_CAL_START_OFFSET, FULL_FLASH_SIZE,
    PARTIAL_116K_SIZE, PARTIAL_128K_SIZE,
};

/// Safety ceiling for `RawSpan` output allocation (16 MiB) so a stray high
/// memory-mapped record cannot trigger an out-of-memory allocation.
pub const MAX_RAW_SPAN_BYTES: usize = 16 * 1024 * 1024;

/// Inferred SP-Daten container role.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SpDatenKind {
    Program0pa,
    Calibration0da,
    Unknown,
}

/// Target flat `.bin` layout for SP-Daten conversion.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum FlatBinLayout {
    Ms45Full1024k,
    Ms45Partial116k,
    Ms45Partial128k,
    RawSpan,
}

impl FlatBinLayout {
    pub fn parse(s: &str) -> Result<Self, String> {
        match s.trim().to_ascii_lowercase().as_str() {
            "ms45_full_1024k" | "full_1024k" | "1024k" | "full" => Ok(FlatBinLayout::Ms45Full1024k),
            "ms45_partial_116k" | "partial_116k" | "116k" => Ok(FlatBinLayout::Ms45Partial116k),
            "ms45_partial_128k" | "partial_128k" | "128k" => Ok(FlatBinLayout::Ms45Partial128k),
            "raw_span" | "raw" => Ok(FlatBinLayout::RawSpan),
            other => Err(format!(
                "Unknown flat binary layout '{other}'. Expected one of: ms45_full_1024k, ms45_partial_116k, ms45_partial_128k, raw_span"
            )),
        }
    }
}

/// Parsed BMW header/footer metadata directives (`$REFERENZ`, `;$CVN`, etc.).
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct SpDatenMetadata {
    pub reference: Option<String>,
    pub cvn: Option<String>,
    pub checksum: Option<String>,
    pub date: Option<String>,
    pub version: Option<String>,
    pub has_signature: bool,
    pub start_linear_address: Option<u32>,
    pub directives: BTreeMap<String, Vec<String>>,
}

/// Contiguous decoded payload segment from an Intel-HEX stream.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct AddressSegment {
    pub start: u32,
    pub data: Vec<u8>,
}

/// Serializable address-range summary for UI display and reports.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SegmentSummary {
    pub start_address: u32,
    pub end_address_exclusive: u32,
    pub length_bytes: usize,
}

/// Lightweight serializable summary of a parsed `.0PA` or `.0DA` file.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SpDatenSummary {
    pub source_name: Option<String>,
    pub file_kind: SpDatenKind,
    pub metadata: SpDatenMetadata,
    pub segments: Vec<SegmentSummary>,
    pub total_data_bytes: usize,
    pub min_address: Option<u32>,
    pub max_address_exclusive: Option<u32>,
    pub record_count: usize,
    pub eof_seen: bool,
    pub custom_record_types: Vec<u8>,
    pub warnings: Vec<String>,
}

/// Complete parsed SP-Daten file including decoded binary segments.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct SpDatenFile {
    pub source_name: Option<String>,
    pub file_kind: SpDatenKind,
    pub metadata: SpDatenMetadata,
    pub segments: Vec<AddressSegment>,
    pub total_data_bytes: usize,
    pub min_address: Option<u32>,
    pub max_address_exclusive: Option<u32>,
    pub record_count: usize,
    pub eof_seen: bool,
    pub custom_record_types: Vec<u8>,
    pub warnings: Vec<String>,
}

impl SpDatenFile {
    pub fn summary(&self) -> SpDatenSummary {
        SpDatenSummary {
            source_name: self.source_name.clone(),
            file_kind: self.file_kind,
            metadata: self.metadata.clone(),
            segments: self
                .segments
                .iter()
                .map(|s| SegmentSummary {
                    start_address: s.start,
                    end_address_exclusive: s.start.saturating_add(s.data.len() as u32),
                    length_bytes: s.data.len(),
                })
                .collect(),
            total_data_bytes: self.total_data_bytes,
            min_address: self.min_address,
            max_address_exclusive: self.max_address_exclusive,
            record_count: self.record_count,
            eof_seen: self.eof_seen,
            custom_record_types: self.custom_record_types.clone(),
            warnings: self.warnings.clone(),
        }
    }
}

/// Result of converting one or more SP-Daten files into a flat `.bin` image.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SpDatenConvertReport {
    pub layout: FlatBinLayout,
    pub base_address: u32,
    pub output_size_bytes: usize,
    pub written_bytes: usize,
    pub unwritten_ff_bytes: usize,
    pub dropped_out_of_range_bytes: usize,
    pub sha256: String,
    pub ms45_info: Option<Ms45BinInfo>,
    pub source_summaries: Vec<SpDatenSummary>,
    pub warnings: Vec<String>,
}

fn decode_hex_bytes(hex: &str, line_no: usize) -> Result<Vec<u8>, String> {
    if hex.len() % 2 != 0 {
        return Err(format!(
            "Line {line_no}: odd number of hex characters ({}) in Intel-HEX record",
            hex.len()
        ));
    }
    let mut out = Vec::with_capacity(hex.len() / 2);
    let bytes = hex.as_bytes();
    for i in (0..bytes.len()).step_by(2) {
        let pair = std::str::from_utf8(&bytes[i..i + 2])
            .map_err(|_| format!("Line {line_no}: non-UTF-8 bytes in Intel-HEX record"))?;
        let val = u8::from_str_radix(pair, 16)
            .map_err(|_| format!("Line {line_no}: invalid hex byte '{pair}'"))?;
        out.push(val);
    }
    Ok(out)
}

fn infer_file_kind(
    source_name: Option<&str>,
    min_addr: Option<u32>,
    max_addr_excl: Option<u32>,
) -> SpDatenKind {
    if let Some(name) = source_name {
        let lower = name.to_ascii_lowercase();
        if lower.ends_with(".0pa") {
            return SpDatenKind::Program0pa;
        }
        if lower.ends_with(".0da") {
            return SpDatenKind::Calibration0da;
        }
    }
    if let (Some(min_a), Some(max_a)) = (min_addr, max_addr_excl) {
        let cal_start = FULL_CAL_START_OFFSET as u32;
        let cal_end_128k = cal_start + PARTIAL_128K_SIZE as u32;
        if min_a >= cal_start && max_a <= cal_end_128k {
            return SpDatenKind::Calibration0da;
        }
        if min_a < cal_start && max_a > cal_start {
            return SpDatenKind::Program0pa;
        }
    }
    SpDatenKind::Unknown
}

fn record_directive(meta: &mut SpDatenMetadata, raw_after_dollar: &str) {
    let trimmed = raw_after_dollar.trim();
    if trimmed.is_empty() {
        return;
    }
    let (key_raw, val_raw) = match trimmed.find(|c: char| c.is_whitespace() || c == ':') {
        Some(idx) => {
            let k = &trimmed[..idx];
            let v = trimmed[idx..]
                .trim_start_matches(|c: char| c.is_whitespace() || c == ':')
                .trim();
            (k, v)
        }
        None => (trimmed, ""),
    };
    let key = key_raw.to_ascii_uppercase();
    let val = val_raw.to_string();

    match key.as_str() {
        "REFERENZ" if meta.reference.is_none() && !val.is_empty() => {
            meta.reference = Some(val.clone());
        }
        "CVN" if meta.cvn.is_none() && !val.is_empty() => {
            meta.cvn = Some(val.clone());
        }
        "CHECKSUMME" | "CHECKSUM" if meta.checksum.is_none() && !val.is_empty() => {
            meta.checksum = Some(val.clone());
        }
        "DATUM" | "DATE" if meta.date.is_none() && !val.is_empty() => {
            meta.date = Some(val.clone());
        }
        "VERSION" if meta.version.is_none() && !val.is_empty() => {
            meta.version = Some(val.clone());
        }
        "SIGNATUR" | "SIGNATURE" => {
            meta.has_signature = true;
        }
        _ => {}
    }

    meta.directives.entry(key).or_default().push(val);
}

fn coalesce_segments(
    mut chunks: Vec<(u32, Vec<u8>)>,
    warnings: &mut Vec<String>,
) -> Vec<AddressSegment> {
    if chunks.is_empty() {
        return Vec::new();
    }
    // Stable sort by start address preserves write order for overlapping ranges.
    chunks.sort_by_key(|(start, _)| *start);

    let mut merged: Vec<AddressSegment> = Vec::new();
    let mut overlap_warned = false;

    for (start, data) in chunks {
        if data.is_empty() {
            continue;
        }
        if let Some(last) = merged.last_mut() {
            let last_end = last.start.saturating_add(last.data.len() as u32);
            if start == last_end {
                last.data.extend_from_slice(&data);
                continue;
            } else if start < last_end {
                if !overlap_warned {
                    warnings.push(format!(
                        "Overlapping Intel-HEX records detected at 0x{start:08X}; later record bytes overwrite earlier ones."
                    ));
                    overlap_warned = true;
                }
                let offset = (start - last.start) as usize;
                let needed_len = offset + data.len();
                if needed_len > last.data.len() {
                    last.data.resize(needed_len, 0xFF);
                }
                last.data[offset..offset + data.len()].copy_from_slice(&data);
                continue;
            }
        }
        merged.push(AddressSegment { start, data });
    }
    merged
}

/// Parse a BMW SP-Daten `.0PA` or `.0DA` text stream into metadata and decoded
/// address segments.
pub fn parse_spdaten_str(content: &str, source_name: Option<&str>) -> Result<SpDatenFile, String> {
    let mut metadata = SpDatenMetadata::default();
    let mut raw_chunks: Vec<(u32, Vec<u8>)> = Vec::new();
    let mut warnings: Vec<String> = Vec::new();
    let mut custom_record_types: Vec<u8> = Vec::new();

    let mut base_address: u32 = 0;
    let mut record_count: usize = 0;
    let mut eof_seen = false;
    let mut in_signature_block = false;

    for (idx, raw_line) in content.lines().enumerate() {
        let line_no = idx + 1;
        let line = raw_line.trim();
        if line.is_empty() {
            continue;
        }

        // BMW metadata directives: `$KEY ...` or `;$KEY ...`
        if let Some(after) = line.strip_prefix('$') {
            in_signature_block = after.to_ascii_uppercase().starts_with("SIGNATUR");
            record_directive(&mut metadata, after);
            continue;
        }
        if let Some(after) = line.strip_prefix(";$") {
            in_signature_block = after.to_ascii_uppercase().starts_with("SIGNATUR");
            record_directive(&mut metadata, after);
            continue;
        }

        // Plain comment lines (`;` or `;;`).
        if line.starts_with(';') {
            in_signature_block = false;
            continue;
        }

        // Intel-HEX record line (`:LLAAAATT[DD...]CC`).
        if let Some(hex_body) = line.strip_prefix(':') {
            in_signature_block = false;
            if hex_body.len() < 10 {
                return Err(format!(
                    "Line {line_no}: Intel-HEX record too short ('{line}')"
                ));
            }
            let bytes = decode_hex_bytes(hex_body, line_no)?;
            let byte_count = bytes[0] as usize;
            let expected_len = 4 + byte_count + 1;
            if bytes.len() != expected_len {
                return Err(format!(
                    "Line {line_no}: Intel-HEX length mismatch (header says {byte_count} data bytes, found {})",
                    bytes.len().saturating_sub(5)
                ));
            }
            let checksum: u8 = bytes.iter().fold(0u8, |acc, &b| acc.wrapping_add(b));
            if checksum != 0 {
                return Err(format!(
                    "Line {line_no}: Intel-HEX checksum failure (sum mod 256 = 0x{checksum:02X}, expected 0x00)"
                ));
            }

            let offset = u16::from_be_bytes([bytes[1], bytes[2]]);
            let rec_type = bytes[3];
            let payload = &bytes[4..4 + byte_count];
            record_count += 1;

            match rec_type {
                0x00 => {
                    let abs_addr = base_address
                        .checked_add(u32::from(offset))
                        .ok_or_else(|| format!("Line {line_no}: 32-bit address overflow"))?;
                    raw_chunks.push((abs_addr, payload.to_vec()));
                }
                0x01 => {
                    eof_seen = true;
                }
                0x02 => {
                    if byte_count != 2 {
                        return Err(format!(
                            "Line {line_no}: Extended Segment Address (0x02) must have 2 bytes, got {byte_count}"
                        ));
                    }
                    let seg = u16::from_be_bytes([payload[0], payload[1]]);
                    base_address = u32::from(seg) << 4;
                }
                0x03 => {
                    // Start Segment Address (CS:IP) — informational only.
                }
                0x04 => {
                    if byte_count != 2 {
                        return Err(format!(
                            "Line {line_no}: Extended Linear Address (0x04) must have 2 bytes, got {byte_count}"
                        ));
                    }
                    let upper = u16::from_be_bytes([payload[0], payload[1]]);
                    base_address = u32::from(upper) << 16;
                }
                0x05 => {
                    if byte_count != 4 {
                        return Err(format!(
                            "Line {line_no}: Start Linear Address (0x05) must have 4 bytes, got {byte_count}"
                        ));
                    }
                    metadata.start_linear_address = Some(u32::from_be_bytes([
                        payload[0], payload[1], payload[2], payload[3],
                    ]));
                }
                other => {
                    if !custom_record_types.contains(&other) {
                        custom_record_types.push(other);
                        warnings.push(format!(
                            "Ignored BMW custom Intel-HEX record type 0x{other:02X} (checksum verified)."
                        ));
                    }
                }
            }
            continue;
        }

        // Continuation hex line inside a multi-line `$SIGNATUR` block.
        if in_signature_block && line.chars().all(|c| c.is_ascii_hexdigit() || c.is_whitespace()) {
            metadata
                .directives
                .entry("SIGNATUR".to_string())
                .or_default()
                .push(line.to_string());
            continue;
        }

        return Err(format!(
            "Line {line_no}: unrecognized SP-Daten line '{line}'"
        ));
    }

    if record_count == 0 {
        return Err("No Intel-HEX records found in SP-Daten input".to_string());
    }
    if !eof_seen {
        warnings.push("Intel-HEX stream ended without an EOF (0x01) record.".to_string());
    }

    custom_record_types.sort_unstable();
    let segments = coalesce_segments(raw_chunks, &mut warnings);
    let total_data_bytes: usize = segments.iter().map(|s| s.data.len()).sum();
    let min_address = segments.first().map(|s| s.start);
    let max_address_exclusive = segments
        .last()
        .map(|s| s.start.saturating_add(s.data.len() as u32));
    let file_kind = infer_file_kind(source_name, min_address, max_address_exclusive);

    Ok(SpDatenFile {
        source_name: source_name.map(|s| s.to_string()),
        file_kind,
        metadata,
        segments,
        total_data_bytes,
        min_address,
        max_address_exclusive,
        record_count,
        eof_seen,
        custom_record_types,
        warnings,
    })
}

/// Convert one or more parsed SP-Daten files (applied in order, e.g. `.0PA`
/// then `.0DA`) into a flat `0xFF`-filled binary buffer and return both the
/// raw bytes and a detailed conversion report.
pub fn convert_spdaten_to_flat_bin(
    files: &[SpDatenFile],
    layout: FlatBinLayout,
    base_address_override: Option<u32>,
) -> Result<(Vec<u8>, SpDatenConvertReport), String> {
    if files.is_empty() {
        return Err("At least one SP-Daten file is required for conversion".to_string());
    }

    let global_min = files.iter().filter_map(|f| f.min_address).min();
    let global_max = files.iter().filter_map(|f| f.max_address_exclusive).max();

    let (min_addr, max_addr_excl) = match (global_min, global_max) {
        (Some(lo), Some(hi)) if hi > lo => (lo, hi),
        _ => return Err("SP-Daten input files contain no binary payload data".to_string()),
    };

    let (base_address, output_size) = match layout {
        FlatBinLayout::Ms45Full1024k => (base_address_override.unwrap_or(0), FULL_FLASH_SIZE),
        FlatBinLayout::Ms45Partial116k => {
            let base = base_address_override.unwrap_or_else(|| {
                if max_addr_excl <= PARTIAL_128K_SIZE as u32 {
                    0
                } else {
                    FULL_CAL_START_OFFSET as u32
                }
            });
            (base, PARTIAL_116K_SIZE)
        }
        FlatBinLayout::Ms45Partial128k => {
            let base = base_address_override.unwrap_or_else(|| {
                if max_addr_excl <= PARTIAL_128K_SIZE as u32 {
                    0
                } else {
                    FULL_CAL_START_OFFSET as u32
                }
            });
            (base, PARTIAL_128K_SIZE)
        }
        FlatBinLayout::RawSpan => {
            let base = base_address_override.unwrap_or(min_addr);
            if max_addr_excl < base {
                return Err(format!(
                    "Requested base_address 0x{base:08X} exceeds highest data address 0x{max_addr_excl:08X}"
                ));
            }
            let span = (max_addr_excl - base) as usize;
            if span == 0 || span > MAX_RAW_SPAN_BYTES {
                return Err(format!(
                    "RawSpan output size ({span} bytes) is outside allowed bounds (1..={MAX_RAW_SPAN_BYTES})"
                ));
            }
            (base, span)
        }
    };

    let mut buf = vec![0xFFu8; output_size];
    let mut written_mask = vec![false; output_size];
    let mut dropped_out_of_range_bytes: usize = 0;
    let mut warnings: Vec<String> = Vec::new();

    for file in files {
        warnings.extend(file.warnings.iter().cloned());
        for seg in &file.segments {
            for (i, &byte) in seg.data.iter().enumerate() {
                let addr = seg.start.saturating_add(i as u32);
                if addr < base_address {
                    dropped_out_of_range_bytes += 1;
                    continue;
                }
                let rel = (addr - base_address) as usize;
                if rel >= output_size {
                    dropped_out_of_range_bytes += 1;
                    continue;
                }
                buf[rel] = byte;
                written_mask[rel] = true;
            }
        }
    }

    if dropped_out_of_range_bytes > 0 {
        warnings.push(format!(
            "{dropped_out_of_range_bytes} payload byte(s) fell outside target window 0x{base_address:08X}..0x{:08X} and were omitted.",
            base_address.saturating_add(output_size as u32)
        ));
    }

    let written_bytes = written_mask.iter().filter(|&&w| w).count();
    if written_bytes == 0 {
        return Err(format!(
            "No payload bytes landed inside target window 0x{base_address:08X}..0x{:08X} (input spans 0x{min_addr:08X}..0x{max_addr_excl:08X})",
            base_address.saturating_add(output_size as u32)
        ));
    }
    let unwritten_ff_bytes = output_size - written_bytes;
    let sha256 = sha256_hex(&buf);

    let ms45_info = if Ms45BinFormat::from_size(buf.len()) != Ms45BinFormat::Unknown {
        Some(inspect_ms45_binary(&buf))
    } else {
        None
    };

    let report = SpDatenConvertReport {
        layout,
        base_address,
        output_size_bytes: output_size,
        written_bytes,
        unwritten_ff_bytes,
        dropped_out_of_range_bytes,
        sha256,
        ms45_info,
        source_summaries: files.iter().map(SpDatenFile::summary).collect(),
        warnings,
    };

    Ok((buf, report))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn ihex_record(addr: u16, rec_type: u8, data: &[u8]) -> String {
        let mut bytes = Vec::with_capacity(4 + data.len() + 1);
        bytes.push(data.len() as u8);
        bytes.push((addr >> 8) as u8);
        bytes.push((addr & 0xFF) as u8);
        bytes.push(rec_type);
        bytes.extend_from_slice(data);
        let sum: u8 = bytes.iter().fold(0u8, |acc, &b| acc.wrapping_add(b));
        let cks = (!sum).wrapping_add(1);
        bytes.push(cks);
        let mut s = String::with_capacity(1 + bytes.len() * 2);
        s.push(':');
        for b in bytes {
            s.push_str(&format!("{b:02X}"));
        }
        s
    }

    #[test]
    fn parses_bmw_0da_headers_extended_linear_addresses_and_custom_record_types() {
        let doc = [
            ";; BMW SP-Daten synthetic MS45.0 calibration",
            "$REFERENZ 7548769",
            "$DATUM 2005-03-15",
            "$VERSION 4560BN00",
            "$CHECKSUMME 1A2B",
            "$SIGNATUR",
            "AABBCCDD11223344",
            ";$CVN DEADBEEF",
            &ihex_record(0x0000, 0x04, &[0x00, 0x04]), // base = 0x0004_0000
            &ihex_record(0x0000, 0x00, b"5WK93011"),
            &ihex_record(0x0008, 0x00, b"4560BN00"),
            &ihex_record(0x0000, 0x10, &[0xAA, 0xBB]), // BMW custom record type 0x10
            &ihex_record(0x0000, 0x01, &[]),
        ]
        .join("\n");

        let parsed = parse_spdaten_str(&doc, Some("A7548769.0DA")).unwrap();
        assert_eq!(parsed.file_kind, SpDatenKind::Calibration0da);
        assert_eq!(parsed.metadata.reference.as_deref(), Some("7548769"));
        assert_eq!(parsed.metadata.cvn.as_deref(), Some("DEADBEEF"));
        assert_eq!(parsed.metadata.checksum.as_deref(), Some("1A2B"));
        assert_eq!(parsed.metadata.date.as_deref(), Some("2005-03-15"));
        assert_eq!(parsed.metadata.version.as_deref(), Some("4560BN00"));
        assert!(parsed.metadata.has_signature);
        assert!(parsed.eof_seen);
        assert_eq!(parsed.custom_record_types, vec![0x10]);
        assert_eq!(parsed.segments.len(), 1);
        assert_eq!(parsed.segments[0].start, 0x0004_0000);
        assert_eq!(&parsed.segments[0].data, b"5WK930114560BN00");
        assert_eq!(parsed.total_data_bytes, 16);
    }

    #[test]
    fn merges_0pa_and_0da_into_1024k_full_and_116k_partial_with_ms45_detection() {
        let opa = [
            "$REFERENZ 7533651",
            &ihex_record(0x0000, 0x04, &[0x00, 0x00]),
            &ihex_record(0x0100, 0x00, b"SIEMENS MS45.0 "),
            &ihex_record(0x0000, 0x01, &[]),
        ]
        .join("\r\n");

        let oda = [
            "$REFERENZ 7548769",
            ";$CVN 4560BN00",
            &ihex_record(0x0000, 0x04, &[0x00, 0x04]),
            &ihex_record(0x0020, 0x00, b"5WK93011 4560BN00"),
            &ihex_record(0x0000, 0x01, &[]),
        ]
        .join("\r\n");

        let f_opa = parse_spdaten_str(&opa, Some("7533651A.0PA")).unwrap();
        let f_oda = parse_spdaten_str(&oda, Some("A7548769.0DA")).unwrap();
        assert_eq!(f_opa.file_kind, SpDatenKind::Program0pa);
        assert_eq!(f_oda.file_kind, SpDatenKind::Calibration0da);

        let (full_bin, full_rep) =
            convert_spdaten_to_flat_bin(&[f_opa.clone(), f_oda.clone()], FlatBinLayout::Ms45Full1024k, None)
                .unwrap();
        assert_eq!(full_bin.len(), FULL_FLASH_SIZE);
        assert_eq!(&full_bin[0x0100..0x010F], b"SIEMENS MS45.0 ");
        assert_eq!(&full_bin[0x40020..0x40031], b"5WK93011 4560BN00");
        assert_eq!(full_bin[0], 0xFF);
        assert_eq!(full_rep.written_bytes, 15 + 17);
        assert_eq!(full_rep.unwritten_ff_bytes, FULL_FLASH_SIZE - 32);
        let info = full_rep.ms45_info.expect("MS45 inspection should run on 1024K");
        assert_eq!(info.format, Ms45BinFormat::Full1024k);
        assert_eq!(info.variant, "MS45.0");
        assert_eq!(info.osid.as_deref(), Some("4560BN00"));
        assert_eq!(info.siemens_id.as_deref(), Some("5WK93011"));

        // Convert just the 0DA to a 116 KB MS4X partial (auto-detects 0x40000 base).
        let (part_bin, part_rep) =
            convert_spdaten_to_flat_bin(&[f_oda], FlatBinLayout::Ms45Partial116k, None).unwrap();
        assert_eq!(part_bin.len(), PARTIAL_116K_SIZE);
        assert_eq!(part_rep.base_address, FULL_CAL_START_OFFSET as u32);
        assert_eq!(&part_bin[0x0020..0x0031], b"5WK93011 4560BN00");
        assert_eq!(part_rep.dropped_out_of_range_bytes, 0);
        let p_info = part_rep.ms45_info.expect("MS45 inspection should run on 116K");
        assert_eq!(p_info.format, Ms45BinFormat::Partial116k);
        assert_eq!(p_info.osid.as_deref(), Some("4560BN00"));
    }

    #[test]
    fn supports_extended_segment_address_and_raw_span_for_generic_ecus() {
        let doc = [
            "$REFERENZ 7591971",
            &ihex_record(0x0000, 0x02, &[0x10, 0x00]), // base = 0x10000
            &ihex_record(0x0000, 0x00, &[0x11, 0x22, 0x33, 0x44]),
            &ihex_record(0x0008, 0x00, &[0xAA, 0xBB]),
            &ihex_record(0x0000, 0x01, &[]),
        ]
        .join("\n");

        let parsed = parse_spdaten_str(&doc, Some("A7591971.0DA")).unwrap();
        let (raw, rep) =
            convert_spdaten_to_flat_bin(&[parsed], FlatBinLayout::RawSpan, None).unwrap();
        assert_eq!(rep.base_address, 0x0001_0000);
        assert_eq!(raw, vec![0x11, 0x22, 0x33, 0x44, 0xFF, 0xFF, 0xFF, 0xFF, 0xAA, 0xBB]);
        assert_eq!(rep.written_bytes, 6);
        assert_eq!(rep.unwritten_ff_bytes, 4);
        assert!(rep.ms45_info.is_none());
    }

    #[test]
    fn rejects_corrupt_intel_hex_checksum_and_malformed_lines_with_line_numbers() {
        let bad_cks = "$REFERENZ 7548769\n:020000040004F7\n:00000001FF\n";
        let err = parse_spdaten_str(bad_cks, None).unwrap_err();
        assert!(err.contains("Line 2"), "got: {err}");
        assert!(err.contains("checksum"), "got: {err}");

        let bad_line = "$REFERENZ 7548769\nGARBAGE_LINE\n:00000001FF\n";
        let err2 = parse_spdaten_str(bad_line, None).unwrap_err();
        assert!(err2.contains("Line 2"), "got: {err2}");
    }

    #[test]
    fn handles_zero_based_0da_into_116k_and_128k_partials() {
        let doc = [
            &ihex_record(0x0000, 0x00, b"4560BO00"),
            &ihex_record(0x0000, 0x01, &[]),
        ]
        .join("\n");
        let parsed = parse_spdaten_str(&doc, Some("zero_based.0DA")).unwrap();
        let (bin_128k, rep) =
            convert_spdaten_to_flat_bin(&[parsed], FlatBinLayout::Ms45Partial128k, None).unwrap();
        assert_eq!(rep.base_address, 0);
        assert_eq!(bin_128k.len(), PARTIAL_128K_SIZE);
        assert_eq!(&bin_128k[0..8], b"4560BO00");
        assert_eq!(
            rep.ms45_info.and_then(|i| i.osid).as_deref(),
            Some("4560BO00")
        );
    }
}
