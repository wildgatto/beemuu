//! Read-only DME fingerprinting and calibration identification (Milestone 3).
//!
//! Queries standard BMW KWP2000 `0x1A` identification subfunctions (`0x80`
//! standard ident, `0x86` extended hardware/software info, `0x87`–`0x89`
//! AIF/UIF programming history, and `0x90` / UDS `0xF190` VIN) to extract:
//!
//! - BMW ZB (*Zusammenbaunummer*) calibration number
//! - Hardware part number & Siemens `5WK` / software identifiers
//! - Vehicle VIN and per-slot UIF/AIF programming history
//! - Auto-detected DME variant (`MS45.0` narrowband vs. `MS45.1` wideband vs. `MS43`)
//!
//! All requests in this module are strictly read-only.

use crate::transport::Transport;
use serde::{Deserialize, Serialize};

use super::{identify, read_vin, service, PResult};

/// Detected DME hardware/software family used to guard downstream XDF maps,
/// checksum engines, and flash layouts.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DmeVariant {
    Ms450,
    Ms451,
    Ms43,
    Other,
    Unknown,
}

impl DmeVariant {
    pub fn label(self) -> &'static str {
        match self {
            DmeVariant::Ms450 => "MS45.0",
            DmeVariant::Ms451 => "MS45.1",
            DmeVariant::Ms43 => "MS43",
            DmeVariant::Other => "Other BMW DME",
            DmeVariant::Unknown => "Unknown",
        }
    }

    pub fn o2_sensor_type(self) -> &'static str {
        match self {
            DmeVariant::Ms450 => "Narrowband (MS45.0)",
            DmeVariant::Ms451 => "Wideband (MS45.1)",
            DmeVariant::Ms43 => "Narrowband (MS43 — incompatible with MS45)",
            DmeVariant::Other | DmeVariant::Unknown => "Unknown",
        }
    }

    pub fn expected_layout(self) -> (Option<usize>, Option<usize>, Option<u32>) {
        match self {
            DmeVariant::Ms450 | DmeVariant::Ms451 => (Some(1_048_576), Some(131_072), Some(0x080000)),
            DmeVariant::Ms43 => (Some(524_288), Some(65_536), Some(0x070000)),
            DmeVariant::Other | DmeVariant::Unknown => (None, None, None),
        }
    }
}

/// One AIF/UIF (*Anwender-Informationsfeld*) programming history record.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct UifEntry {
    /// KWP2000 `0x1A` subfunction slot (`0x87` = current, `0x88`/`0x89` = prior).
    pub slot: u8,
    pub vin: Option<String>,
    pub zb_number: Option<String>,
    pub programming_date: Option<String>,
    pub dealer_or_tester: Option<String>,
    pub raw_hex: String,
}

/// Complete read-only DME fingerprint returned to the UI and downstream safety gates.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DmeFingerprint {
    pub address: u8,
    pub variant: DmeVariant,
    pub variant_label: String,
    pub o2_sensor_type: String,
    pub confidence: String,
    pub zb_number: Option<String>,
    pub hw_number: Option<String>,
    pub sw_version: Option<String>,
    pub siemens_id: Option<String>,
    pub vin: Option<String>,
    pub raw_ident: Option<String>,
    pub raw_ident_hex: Option<String>,
    pub raw_ext_ident: Option<String>,
    pub uif_history: Vec<UifEntry>,
    pub expected_full_size_bytes: Option<usize>,
    pub expected_cal_size_bytes: Option<usize>,
    pub cal_start_addr: Option<u32>,
    pub warnings: Vec<String>,
}

/// Verified MS45.0 BMW 7-digit hardware/ZB numbers and Siemens 5WK identifiers.
const KNOWN_MS450_TOKENS: &[&str] = &[
    "7548769",
    "7533651",
    "7541335",
    "7543157",
    "7561504",
    "5WK93011",
    "5WK93014",
    "5WK93016",
    "5WK93018",
    "5WK93022",
];

/// Verified MS45.1 BMW 7-digit hardware/ZB numbers (wideband O2).
const KNOWN_MS451_TOKENS: &[&str] = &["7548770"];

/// Verified MS43 BMW/Siemens identifiers (older 512 KB M54 DME — must not be
/// confused with MS45).
const KNOWN_MS43_TOKENS: &[&str] = &["7536845", "5WK90012"];

fn bytes_to_hex(bytes: &[u8]) -> String {
    let mut s = String::with_capacity(bytes.len() * 2);
    for b in bytes {
        use std::fmt::Write;
        let _ = write!(&mut s, "{b:02X}");
    }
    s
}

fn bytes_to_ascii(bytes: &[u8]) -> String {
    bytes
        .iter()
        .map(|&b| {
            if b.is_ascii_graphic() || b == b' ' {
                b as char
            } else {
                ' '
            }
        })
        .collect::<String>()
        .split_whitespace()
        .collect::<Vec<_>>()
        .join(" ")
}

/// Decode packed BCD bytes into a digit string. Returns `None` if any nibble
/// is not a valid decimal digit (`0..=9`).
fn decode_bcd(bytes: &[u8]) -> Option<String> {
    if bytes.is_empty() {
        return None;
    }
    let mut out = String::with_capacity(bytes.len() * 2);
    for &b in bytes {
        let hi = (b >> 4) & 0x0F;
        let lo = b & 0x0F;
        if hi > 9 || lo > 9 {
            return None;
        }
        out.push((b'0' + hi) as char);
        out.push((b'0' + lo) as char);
    }
    Some(out)
}

/// Normalize a 7- or 8-digit BCD/ASCII BMW part number (dropping a single
/// leading zero when packed into 4 BCD bytes, e.g. `07548769` -> `7548769`).
fn normalize_bmw_part_number(raw: &str) -> Option<String> {
    let digits: String = raw.chars().filter(|c| c.is_ascii_digit()).collect();
    if digits.len() == 8 && digits.starts_with('0') {
        let trimmed = &digits[1..];
        if trimmed.chars().any(|c| c != '0') {
            return Some(trimmed.to_string());
        }
        return None;
    }
    if digits.len() == 7 && digits.chars().any(|c| c != '0') {
        return Some(digits);
    }
    None
}

/// Extract a key-value token like `ZB:7548769`, `HW=7548769`, or `SW:4560`
/// from an ASCII ident string.
fn extract_kv(text: &str, keys: &[&str]) -> Option<String> {
    let upper = text.to_ascii_uppercase();
    for key in keys {
        for sep in [':', '='] {
            let needle = format!("{key}{sep}");
            if let Some(pos) = upper.find(&needle) {
                let rest = &text[pos + needle.len()..];
                let val: String = rest
                    .trim_start()
                    .chars()
                    .take_while(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '-' | '_'))
                    .collect();
                if !val.is_empty() {
                    return Some(val);
                }
            }
        }
    }
    None
}

/// Extract the first Siemens `5WKxxxxx` hardware identifier from ASCII text.
fn extract_siemens_5wk(text: &str) -> Option<String> {
    let upper = text.to_ascii_uppercase();
    let pos = upper.find("5WK")?;
    let token: String = upper[pos..]
        .chars()
        .take_while(|c| c.is_ascii_alphanumeric())
        .collect();
    if token.len() >= 8 {
        Some(token[..8].to_string())
    } else {
        None
    }
}

/// Extract the first plausible 7-digit BMW part/ZB number from ASCII text
/// (starts with `7` or `1`, e.g., `7548769` or `1430940`).
fn extract_bmw_7digit(text: &str) -> Option<String> {
    for raw_tok in text.split(|c: char| !c.is_ascii_alphanumeric()) {
        if raw_tok.len() == 7
            && raw_tok.chars().all(|c| c.is_ascii_digit())
            && (raw_tok.starts_with('7') || raw_tok.starts_with('1'))
        {
            return Some(raw_tok.to_string());
        }
    }
    None
}

/// Parse a KWP2000 `1A 80` response body (bytes after `[0x5A, 0x80]`).
///
/// Handles both ASCII identification payloads (e.g., simulator or ASCII ECU
/// strings) and standard BMW packed-BCD EDIABAS `IDENT` records where bytes
/// `0..4` hold the 7-digit BMW hardware number and bytes `12..14` hold the
/// software version.
pub fn parse_ident_80(
    body: &[u8],
) -> (Option<String>, Option<String>, Option<String>, Option<String>) {
    let ascii = bytes_to_ascii(body);
    let mut hw = extract_kv(&ascii, &["HW", "HWNR", "HWN"]);
    let mut sw = extract_kv(&ascii, &["SW", "SWNR", "SWV", "CAL"]);
    let mut zb = extract_kv(&ascii, &["ZB", "ZBNR", "ZUSB"]);
    let siemens = extract_siemens_5wk(&ascii);

    // If the payload is binary/BCD rather than printable ASCII, parse the
    // standard BMW EDIABAS IDENT header: bytes 0..4 = 7-digit BCD HW part no.
    let printable_count = body
        .iter()
        .filter(|&&b| b.is_ascii_graphic() || b == b' ')
        .count();
    let looks_binary = !body.is_empty() && printable_count * 2 < body.len();

    if looks_binary && body.len() >= 4 {
        if hw.is_none() {
            if let Some(bcd) = decode_bcd(&body[0..4]) {
                hw = normalize_bmw_part_number(&bcd);
            }
        }
        if sw.is_none() && body.len() >= 14 {
            if let Some(bcd_sw) = decode_bcd(&body[12..14]) {
                if bcd_sw.chars().any(|c| c != '0') {
                    sw = Some(bcd_sw);
                }
            }
        }
    }

    if hw.is_none() {
        hw = extract_bmw_7digit(&ascii);
    }
    if zb.is_none() {
        zb = extract_kv(&ascii, &["ZB", "ZBNR"]);
    }

    (hw, sw, zb, siemens)
}

/// Format a 6-digit (`YYMMDD`) or 8-digit (`YYYYMMDD`) date string into `YYYY-MM-DD`.
fn format_uif_date(digits: &str) -> Option<String> {
    if digits.len() == 8 && digits.chars().all(|c| c.is_ascii_digit()) {
        let y: u32 = digits[0..4].parse().ok()?;
        let m: u32 = digits[4..6].parse().ok()?;
        let d: u32 = digits[6..8].parse().ok()?;
        if (1995..=2099).contains(&y) && (1..=12).contains(&m) && (1..=31).contains(&d) {
            return Some(format!("{y:04}-{m:02}-{d:02}"));
        }
    } else if digits.len() == 6 && digits.chars().all(|c| c.is_ascii_digit()) {
        let yy: u32 = digits[0..2].parse().ok()?;
        let m: u32 = digits[2..4].parse().ok()?;
        let d: u32 = digits[4..6].parse().ok()?;
        let y = if yy >= 90 { 1900 + yy } else { 2000 + yy };
        if (1..=12).contains(&m) && (1..=31).contains(&d) {
            return Some(format!("{y:04}-{m:02}-{d:02}"));
        }
    }
    None
}

/// Parse a KWP2000 `1A 87` / `1A 88` / `1A 89` AIF/UIF response body (bytes
/// after `[0x5A, slot]`).
///
/// Supports both:
/// - Key-value ASCII records (e.g., `VIN:4USBT33525L000001 ZB:7548769 DATE:20050314 DEALER:01234`)
/// - Standard BMW packed-BCD AIF layout:
///   - `0..7`: 7-char short VIN (or `0..17` full VIN if 17 ASCII alphanumeric bytes)
///   - `7..11`: 4-byte BCD ZB number (7 digits, zero-padded on left)
///   - `11..15` (or `11..14`): 4-byte `YYYYMMDD` or 3-byte `YYMMDD` BCD programming date
///   - `15..18` (optional): dealer / tester ID in BCD or ASCII
pub fn parse_uif_entry(slot: u8, body: &[u8]) -> Option<UifEntry> {
    if body.is_empty() || body.iter().all(|&b| b == 0x00 || b == 0xFF) {
        return None;
    }

    let raw_hex = bytes_to_hex(body);
    let ascii = bytes_to_ascii(body);

    // 1. Key-value ASCII format (simulator or ASCII-formatted ECU).
    if ascii.contains("ZB:") || ascii.contains("ZB=") || ascii.contains("VIN:") || ascii.contains("VIN=") {
        let vin = extract_kv(&ascii, &["VIN"]);
        let zb = extract_kv(&ascii, &["ZB", "ZBNR", "ZUSB"])
            .and_then(|v| normalize_bmw_part_number(&v).or(Some(v)));
        let date_raw = extract_kv(&ascii, &["DATE", "PROG", "DATUM"]);
        let programming_date = date_raw
            .as_deref()
            .and_then(|d| {
                let clean: String = d.chars().filter(|c| c.is_ascii_digit()).collect();
                format_uif_date(&clean)
            })
            .or(date_raw);
        let dealer_or_tester = extract_kv(&ascii, &["DEALER", "TESTER", "HO"]);

        return Some(UifEntry {
            slot,
            vin,
            zb_number: zb,
            programming_date,
            dealer_or_tester,
            raw_hex,
        });
    }

    // 2. Standard BMW packed-BCD AIF binary layout.
    let mut vin = None;
    let mut zb_number = None;
    let mut programming_date = None;
    let mut dealer_or_tester = None;

    // Full 17-char ASCII VIN at offset 0 (some newer AIF records)
    if body.len() >= 25
        && body[0..17].iter().all(|b| b.is_ascii_alphanumeric())
    {
        vin = Some(String::from_utf8_lossy(&body[0..17]).to_string());
        if let Some(bcd) = decode_bcd(&body[17..21]) {
            zb_number = normalize_bmw_part_number(&bcd);
        }
        if let Some(bcd) = decode_bcd(&body[21..25]) {
            programming_date = format_uif_date(&bcd);
        }
        if body.len() >= 28 {
            if let Some(bcd) = decode_bcd(&body[25..28]) {
                if bcd.chars().any(|c| c != '0') {
                    dealer_or_tester = Some(bcd);
                }
            }
        }
    } else if body.len() >= 14 {
        // Classic E-series 7-char short VIN at bytes 0..7
        if body[0..7].iter().all(|b| b.is_ascii_alphanumeric()) {
            vin = Some(String::from_utf8_lossy(&body[0..7]).to_string());
        }
        if let Some(bcd) = decode_bcd(&body[7..11]) {
            zb_number = normalize_bmw_part_number(&bcd);
        }
        if body.len() >= 15 {
            if let Some(bcd) = decode_bcd(&body[11..15]) {
                programming_date = format_uif_date(&bcd);
            }
        }
        if programming_date.is_none() {
            if let Some(bcd) = decode_bcd(&body[11..14]) {
                programming_date = format_uif_date(&bcd);
            }
        }
        if body.len() >= 18 {
            if let Some(bcd) = decode_bcd(&body[15..18]) {
                if bcd.chars().any(|c| c != '0') {
                    dealer_or_tester = Some(bcd);
                }
            }
        }
    }

    if vin.is_none() && zb_number.is_none() && programming_date.is_none() {
        // Fallback: salvage any 7-digit ZB from ASCII
        zb_number = extract_bmw_7digit(&ascii);
    }

    Some(UifEntry {
        slot,
        vin,
        zb_number,
        programming_date,
        dealer_or_tester,
        raw_hex,
    })
}

/// Classify the DME family (`MS45.0` vs. `MS45.1` vs. `MS43` vs. `Other`)
/// from collected identification strings and part numbers.
pub fn detect_dme_variant(
    raw_ident: Option<&str>,
    raw_ext_ident: Option<&str>,
    hw_number: Option<&str>,
    zb_number: Option<&str>,
    sw_version: Option<&str>,
    siemens_id: Option<&str>,
) -> (DmeVariant, &'static str) {
    let mut corpus = String::new();
    for part in [raw_ident, raw_ext_ident, hw_number, zb_number, sw_version, siemens_id]
        .into_iter()
        .flatten()
    {
        corpus.push_str(&part.to_ascii_uppercase());
        corpus.push(' ');
    }

    // 1. Explicit variant strings carry highest confidence.
    if corpus.contains("MS45.1") || corpus.contains("MS451") {
        return (DmeVariant::Ms451, "high");
    }
    if corpus.contains("MS45.0") || corpus.contains("MS450") {
        return (DmeVariant::Ms450, "high");
    }
    if corpus.contains("MS43") {
        return (DmeVariant::Ms43, "high");
    }

    // 2. Verified BMW 7-digit part numbers and Siemens 5WK hardware IDs.
    if KNOWN_MS451_TOKENS.iter().any(|tok| corpus.contains(tok)) {
        return (DmeVariant::Ms451, "high");
    }
    if KNOWN_MS450_TOKENS.iter().any(|tok| corpus.contains(tok)) {
        return (DmeVariant::Ms450, "high");
    }
    if KNOWN_MS43_TOKENS.iter().any(|tok| corpus.contains(tok)) {
        return (DmeVariant::Ms43, "high");
    }

    // 3. Generic MS45 string without .0/.1 suffix -> medium confidence MS45.0
    //    fallback (caller also receives a warning to verify O2 sensor type).
    if corpus.contains("MS45") {
        return (DmeVariant::Ms450, "medium");
    }

    // 4. Other known BMW DME families.
    for other in ["MSV70", "MSV80", "MSD80", "MSD81", "MEVD17", "MSS54", "ME7.2", "MS42"] {
        if corpus.contains(other) {
            return (DmeVariant::Other, "high");
        }
    }

    (DmeVariant::Unknown, "low")
}

fn query_kwp_ident(t: &mut dyn Transport, target: u8, sub: u8) -> Option<Vec<u8>> {
    let resp = service(t, target, &[0x1A, sub]).ok()?;
    if resp.first() == Some(&0x5A) && resp.get(1) == Some(&sub) && resp.len() > 2 {
        Some(resp[2..].to_vec())
    } else {
        None
    }
}

/// Perform a strictly read-only DME fingerprint over KWP2000.
///
/// Queries:
/// - `1A 80` standard identification (and falls back to `identify` for ENET)
/// - `1A 86` extended hardware/software identification (optional)
/// - `1A 87`–`1A 89` AIF/UIF programming history slots (optional)
/// - `read_vin` (UDS `22 F190` / KWP `1A 90` DME+CAS fallback)
pub fn read_dme_fingerprint(t: &mut dyn Transport, target: u8) -> PResult<DmeFingerprint> {
    let raw_80_bytes = query_kwp_ident(t, target, 0x80);
    let raw_ident = match &raw_80_bytes {
        Some(b) => Some(bytes_to_ascii(b)),
        None => identify(t, target).ok(),
    };
    let raw_ident_hex = raw_80_bytes.as_deref().map(bytes_to_hex);

    let (mut hw_number, mut sw_version, mut zb_number, mut siemens_id) = match &raw_80_bytes {
        Some(b) => parse_ident_80(b),
        None => match raw_ident.as_deref() {
            Some(s) => parse_ident_80(s.as_bytes()),
            None => (None, None, None, None),
        },
    };

    // Optional extended ident (1A 86)
    let raw_ext_bytes = query_kwp_ident(t, target, 0x86);
    let raw_ext_ident = raw_ext_bytes.as_deref().map(bytes_to_ascii);
    if let Some(ext) = raw_ext_bytes.as_deref() {
        let (ehw, esw, ezb, esiemens) = parse_ident_80(ext);
        if hw_number.is_none() {
            hw_number = ehw;
        }
        if sw_version.is_none() {
            sw_version = esw;
        }
        if zb_number.is_none() {
            zb_number = ezb;
        }
        if siemens_id.is_none() {
            siemens_id = esiemens;
        }
    }

    // Optional UIF / AIF programming history (1A 87 = current, 1A 88 / 1A 89 = prior)
    let mut uif_history = Vec::new();
    for slot in [0x87u8, 0x88, 0x89] {
        let Some(uif_bytes) = query_kwp_ident(t, target, slot) else {
            break;
        };
        if let Some(entry) = parse_uif_entry(slot, &uif_bytes) {
            if uif_history.iter().any(|prev: &UifEntry| prev.raw_hex == entry.raw_hex) {
                continue;
            }
            if zb_number.is_none() {
                zb_number = entry.zb_number.clone();
            }
            uif_history.push(entry);
        }
    }

    // Best-effort full 17-char VIN
    let vin = read_vin(t).ok().or_else(|| {
        uif_history
            .iter()
            .find_map(|u| u.vin.as_ref().filter(|v| v.len() == 17).cloned())
    });

    if raw_ident.is_none() && raw_ext_ident.is_none() && uif_history.is_empty() && vin.is_none() {
        return Err(format!(
            "No identification response from ECU 0x{target:02X} (1A 80 / 1A 86 / 1A 87 / VIN all failed)"
        ));
    }

    let (variant, confidence) = detect_dme_variant(
        raw_ident.as_deref(),
        raw_ext_ident.as_deref(),
        hw_number.as_deref(),
        zb_number.as_deref(),
        sw_version.as_deref(),
        siemens_id.as_deref(),
    );
    let (expected_full_size_bytes, expected_cal_size_bytes, cal_start_addr) =
        variant.expected_layout();

    let mut warnings = Vec::new();
    if confidence == "medium" && variant == DmeVariant::Ms450 {
        warnings.push(
            "Generic MS45 string detected without explicit .0/.1 suffix — verify narrowband (MS45.0) vs wideband (MS45.1) against the DME label."
                .to_string(),
        );
    }
    if variant == DmeVariant::Ms451 {
        warnings.push(
            "MS45.1 (wideband O2) detected — do not flash MS45.0 narrowband calibrations onto this DME."
                .to_string(),
        );
    }
    if variant == DmeVariant::Ms43 {
        warnings.push(
            "MS43 (512 KB) detected — incompatible with MS45 1 MB / 128 KB calibration maps and checksums."
                .to_string(),
        );
    }

    // Detect VIN mismatch between vehicle VIN and latest UIF entry (swapped / donor DME).
    if let (Some(full_vin), Some(latest_uif_vin)) = (
        vin.as_deref(),
        uif_history.first().and_then(|u| u.vin.as_deref()),
    ) {
        let matches = if latest_uif_vin.len() == 17 {
            full_vin.eq_ignore_ascii_case(latest_uif_vin)
        } else if latest_uif_vin.len() == 7 && full_vin.len() == 17 {
            full_vin[10..].eq_ignore_ascii_case(latest_uif_vin)
        } else {
            true
        };
        if !matches {
            warnings.push(format!(
                "UIF VIN ({latest_uif_vin}) does not match vehicle VIN ({full_vin}) — this DME may be a donor/bench unit."
            ));
        }
    }

    Ok(DmeFingerprint {
        address: target,
        variant,
        variant_label: variant.label().to_string(),
        o2_sensor_type: variant.o2_sensor_type().to_string(),
        confidence: confidence.to_string(),
        zb_number,
        hw_number,
        sw_version,
        siemens_id,
        vin,
        raw_ident,
        raw_ident_hex,
        raw_ext_ident,
        uif_history,
        expected_full_size_bytes,
        expected_cal_size_bytes,
        cal_start_addr,
        warnings,
    })
}

/// Offline helper: inspect a loaded MS45 `.bin` buffer (128 KB partial or 1 MB
/// full flash) to detect `MS45.0` vs. `MS45.1`, Siemens `5WK` ID, and ZB/HW
/// markers without a live vehicle connection.
pub fn fingerprint_binary(bytes: &[u8]) -> DmeFingerprint {
    let ascii = bytes_to_ascii(bytes);
    let siemens_id = extract_siemens_5wk(&ascii);
    let zb_number = extract_kv(&ascii, &["ZB", "ZBNR"]).or_else(|| extract_bmw_7digit(&ascii));
    let sw_version = extract_kv(&ascii, &["SW", "CAL"]);
    let (variant, confidence) = detect_dme_variant(
        Some(&ascii),
        None,
        None,
        zb_number.as_deref(),
        sw_version.as_deref(),
        siemens_id.as_deref(),
    );
    let (expected_full_size_bytes, expected_cal_size_bytes, cal_start_addr) =
        variant.expected_layout();

    let mut warnings = Vec::new();
    if matches!(variant, DmeVariant::Ms450 | DmeVariant::Ms451)
        && bytes.len() != 131_072
        && bytes.len() != 1_048_576
    {
        warnings.push(format!(
            "Binary length is {} bytes (expected 131072 B partial or 1048576 B full MS45 dump).",
            bytes.len()
        ));
    }

    DmeFingerprint {
        address: 0x12,
        variant,
        variant_label: variant.label().to_string(),
        o2_sensor_type: variant.o2_sensor_type().to_string(),
        confidence: confidence.to_string(),
        zb_number,
        hw_number: None,
        sw_version,
        siemens_id,
        vin: None,
        raw_ident: None,
        raw_ident_hex: None,
        raw_ext_ident: None,
        uif_history: Vec::new(),
        expected_full_size_bytes,
        expected_cal_size_bytes,
        cal_start_addr,
        warnings,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::transport::{Result as TResult, TransportError};
    use std::collections::HashMap;

    struct MockKwp {
        responses: HashMap<(u8, Vec<u8>), Vec<u8>>,
    }

    impl MockKwp {
        fn new() -> Self {
            Self {
                responses: HashMap::new(),
            }
        }
        fn on(mut self, target: u8, req: &[u8], resp: &[u8]) -> Self {
            self.responses.insert((target, req.to_vec()), resp.to_vec());
            self
        }
    }

    impl Transport for MockKwp {
        fn name(&self) -> &'static str {
            "MockKwp"
        }
        fn request(&mut self, target: u8, payload: &[u8]) -> TResult<Vec<u8>> {
            self.responses
                .get(&(target, payload.to_vec()))
                .cloned()
                .ok_or(TransportError::Timeout)
        }
    }

    #[test]
    fn parses_bcd_ms450_ident_and_uif_with_matching_vin() {
        // 1A 80 BCD payload: HW 07548769, coding/diag/bus, date, supplier, SW 4560
        let mut ident_80 = vec![0x5A, 0x80];
        ident_80.extend_from_slice(&[
            0x07, 0x54, 0x87, 0x69, // HW 7548769
            0x03, 0x12, 0x00, 0x05, // coding/diag/bus/wk
            0x03, 0x14, 0x22, 0x01, // date/supplier
            0x45, 0x60, // SW 4560
        ]);

        // 1A 87 BCD AIF: 7-char short VIN "L000001" + ZB 07561504 + date 20050314 + dealer 012345
        let mut uif_87 = vec![0x5A, 0x87];
        uif_87.extend_from_slice(b"L000001");
        uif_87.extend_from_slice(&[0x07, 0x56, 0x15, 0x04]); // ZB 7561504
        uif_87.extend_from_slice(&[0x20, 0x05, 0x03, 0x14]); // 2005-03-14
        uif_87.extend_from_slice(&[0x01, 0x23, 0x45]); // dealer

        let mut vin_90 = vec![0x5A, 0x90];
        vin_90.extend_from_slice(b"4USBT33525L000001");

        let mut t = MockKwp::new()
            .on(0x12, &[0x1A, 0x80], &ident_80)
            .on(0x12, &[0x1A, 0x86], &[0x7F, 0x1A, 0x12])
            .on(0x12, &[0x1A, 0x87], &uif_87)
            .on(0x12, &[0x1A, 0x88], &[0x7F, 0x1A, 0x12])
            .on(0x12, &[0x22, 0xF1, 0x90], &[0x7F, 0x22, 0x31])
            .on(0x12, &[0x1A, 0x90], &vin_90);

        let fp = read_dme_fingerprint(&mut t, 0x12).expect("fingerprint succeeds");
        assert_eq!(fp.variant, DmeVariant::Ms450);
        assert_eq!(fp.confidence, "high");
        assert_eq!(fp.hw_number.as_deref(), Some("7548769"));
        assert_eq!(fp.sw_version.as_deref(), Some("4560"));
        assert_eq!(fp.zb_number.as_deref(), Some("7561504"));
        assert_eq!(fp.vin.as_deref(), Some("4USBT33525L000001"));
        assert_eq!(fp.uif_history.len(), 1);
        assert_eq!(fp.uif_history[0].programming_date.as_deref(), Some("2005-03-14"));
        assert_eq!(fp.uif_history[0].dealer_or_tester.as_deref(), Some("012345"));
        assert_eq!(fp.expected_full_size_bytes, Some(1_048_576));
        assert_eq!(fp.expected_cal_size_bytes, Some(131_072));
        assert_eq!(fp.cal_start_addr, Some(0x080000));
        assert!(fp.warnings.is_empty(), "unexpected warnings: {:?}", fp.warnings);
    }

    #[test]
    fn detects_ms451_wideband_and_vin_mismatch_warning() {
        let mut ident_80 = vec![0x5A, 0x80];
        ident_80.extend_from_slice(b"SIEMENS MS45.1 HW:7548770 SW:4570");

        let mut uif_87 = vec![0x5A, 0x87];
        uif_87.extend_from_slice(b"VIN:WBAEV53405K999999 ZB:7548770 DATE:20050601 DEALER:00421");

        let mut vin_90 = vec![0x5A, 0x90];
        vin_90.extend_from_slice(b"4USBT33525L000001");

        let mut t = MockKwp::new()
            .on(0x12, &[0x1A, 0x80], &ident_80)
            .on(0x12, &[0x1A, 0x87], &uif_87)
            .on(0x12, &[0x1A, 0x90], &vin_90);

        let fp = read_dme_fingerprint(&mut t, 0x12).expect("fingerprint succeeds");
        assert_eq!(fp.variant, DmeVariant::Ms451);
        assert_eq!(fp.o2_sensor_type, "Wideband (MS45.1)");
        assert!(fp.warnings.iter().any(|w| w.contains("MS45.1")));
        assert!(fp.warnings.iter().any(|w| w.contains("does not match vehicle VIN")));
    }

    #[test]
    fn flags_ms43_as_incompatible_with_ms45() {
        let mut ident_80 = vec![0x5A, 0x80];
        ident_80.extend_from_slice(b"SIEMENS MS43 5WK90012 HW:7536845");

        let mut t = MockKwp::new().on(0x12, &[0x1A, 0x80], &ident_80);

        let fp = read_dme_fingerprint(&mut t, 0x12).expect("fingerprint succeeds");
        assert_eq!(fp.variant, DmeVariant::Ms43);
        assert_eq!(fp.expected_full_size_bytes, Some(524_288));
        assert!(fp.warnings.iter().any(|w| w.contains("MS43")));
    }

    #[test]
    fn fingerprint_binary_identifies_128k_ms450_dump() {
        let mut bin = vec![0xFFu8; 131_072];
        let tag = b"SIEMENS MS45.0 5WK93022 ZB:7548769 SW:4560";
        bin[0x100..0x100 + tag.len()].copy_from_slice(tag);

        let fp = fingerprint_binary(&bin);
        assert_eq!(fp.variant, DmeVariant::Ms450);
        assert_eq!(fp.siemens_id.as_deref(), Some("5WK93022"));
        assert_eq!(fp.zb_number.as_deref(), Some("7548769"));
        assert!(fp.warnings.is_empty());
    }
}
