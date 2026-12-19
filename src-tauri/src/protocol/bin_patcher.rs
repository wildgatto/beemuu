//! OSID-Verified Binary Patcher (Strict Pre-Byte Match + Auto-Backup + Revert).
//!
//! Applies or reverts user-supplied JSON binary patch specifications against
//! Siemens MS45 / classic BMW `.bin` images using strict fail-closed rules:
//! 1. **OSID & Size Gate**: refuses to patch if `expected_osid` or
//!    `expected_bin_size` does not match the inspected binary.
//! 2. **16-Bit BDM Byte-Swap Gate**: refuses to patch byte-swapped BDM reads.
//! 3. **100% Pre-Byte Verification**: every single hunk must match its declared
//!    `original_hex` (for `apply`) or `patched_hex` (for `revert`) byte-for-byte
//!    before a single byte is written — never guesses or partially patches.
//! 4. **Non-Overlapping & Bounds Checked**: rejects overlapping or out-of-range
//!    hunks up front.
//! 5. **Automatic SHA-256 Backup**: `apply` writes and verifies a `.bak` copy
//!    of the untouched input binary before writing the patched output file.

use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};

use super::backup::sha256_hex;
use super::ms45_bin::inspect_ms45_binary;

/// Single contiguous byte-replacement hunk in a user-supplied patch spec.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct BinaryPatchHunk {
    pub label: String,
    /// Hex (`"0x040100"`) or decimal (`"262400"`) byte offset into the binary.
    pub offset: String,
    /// Exact expected stock bytes (whitespace-tolerant hex, e.g. `"11 22 33 44"`).
    pub original_hex: String,
    /// Exact replacement bytes (must have identical byte length to `original_hex`).
    pub patched_hex: String,
}

/// User-supplied JSON specification for an OSID-verified binary patch.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct BinaryPatchSpec {
    #[serde(default = "default_schema_version")]
    pub schema_version: u32,
    pub name: String,
    #[serde(default)]
    pub description: Option<String>,
    #[serde(default)]
    pub target_variant: Option<String>,
    #[serde(default)]
    pub expected_osid: Option<String>,
    #[serde(default)]
    pub expected_bin_size: Option<usize>,
    pub hunks: Vec<BinaryPatchHunk>,
}

fn default_schema_version() -> u32 {
    1
}

/// Per-hunk verification state.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum HunkStatus {
    MatchesOriginal,
    AlreadyPatched,
    Mismatch,
    OutOfBounds,
}

/// Overall state of a binary against a patch spec.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum PatchState {
    ReadyToApply,
    AlreadyApplied,
    Blocked,
}

/// Per-hunk audit row returned in [`PatchReport`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct HunkAudit {
    pub label: String,
    pub offset: usize,
    pub offset_hex: String,
    pub length: usize,
    pub status: HunkStatus,
    pub expected_original_hex: String,
    pub expected_patched_hex: String,
    pub actual_hex: String,
}

/// Structured report returned by `verify`, `apply`, and `revert`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PatchReport {
    pub action: String,
    pub succeeded: bool,
    pub state: PatchState,
    pub patch_name: String,
    pub detected_variant: String,
    pub detected_osid: Option<String>,
    pub bin_size_bytes: usize,
    pub input_sha256: String,
    pub output_sha256: Option<String>,
    pub backup_path: Option<String>,
    pub output_path: Option<String>,
    pub hunks: Vec<HunkAudit>,
    pub blockers: Vec<String>,
    pub warnings: Vec<String>,
}

struct ParsedHunk {
    label: String,
    offset: usize,
    original: Vec<u8>,
    patched: Vec<u8>,
}

/// Parse a hex (`0x...`) or decimal byte offset string.
pub fn parse_offset(raw: &str) -> Result<usize, String> {
    let s = raw.trim();
    if s.is_empty() {
        return Err("Hunk offset cannot be empty.".to_string());
    }
    if let Some(hex) = s.strip_prefix("0x").or_else(|| s.strip_prefix("0X")) {
        usize::from_str_radix(hex, 16)
            .map_err(|_| format!("Invalid hex offset '{raw}'."))
    } else {
        s.parse::<usize>()
            .map_err(|_| format!("Invalid decimal/hex offset '{raw}' (prefix hex with 0x)."))
    }
}

/// Decode a whitespace/comma/underscore-tolerant hex byte string.
pub fn parse_hex_bytes(raw: &str) -> Result<Vec<u8>, String> {
    let cleaned: String = raw
        .chars()
        .filter(|c| !c.is_ascii_whitespace() && *c != ',' && *c != '_' && *c != '-')
        .collect();
    let hex = cleaned
        .strip_prefix("0x")
        .or_else(|| cleaned.strip_prefix("0X"))
        .unwrap_or(&cleaned);
    if hex.is_empty() {
        return Err("Hex byte sequence cannot be empty.".to_string());
    }
    if hex.len() % 2 != 0 {
        return Err(format!(
            "Hex byte sequence '{}' has odd length ({}).",
            raw.trim(),
            hex.len()
        ));
    }
    let mut out = Vec::with_capacity(hex.len() / 2);
    for chunk in hex.as_bytes().chunks_exact(2) {
        let pair = std::str::from_utf8(chunk).map_err(|_| "Non-ASCII hex input".to_string())?;
        let byte = u8::from_str_radix(pair, 16)
            .map_err(|_| format!("Invalid hex byte '{pair}' in '{}'.", raw.trim()))?;
        out.push(byte);
    }
    Ok(out)
}

fn format_hex_bytes(bytes: &[u8]) -> String {
    bytes
        .iter()
        .map(|b| format!("{b:02X}"))
        .collect::<Vec<_>>()
        .join(" ")
}

fn parse_and_validate_spec(spec: &BinaryPatchSpec) -> Result<Vec<ParsedHunk>, String> {
    if spec.name.trim().is_empty() {
        return Err("Patch spec 'name' cannot be empty.".to_string());
    }
    if spec.hunks.is_empty() {
        return Err("Patch spec must contain at least one hunk.".to_string());
    }
    let mut parsed = Vec::with_capacity(spec.hunks.len());
    for (idx, h) in spec.hunks.iter().enumerate() {
        let label = if h.label.trim().is_empty() {
            format!("Hunk #{}", idx + 1)
        } else {
            h.label.trim().to_string()
        };
        let offset = parse_offset(&h.offset)?;
        let original = parse_hex_bytes(&h.original_hex)
            .map_err(|e| format!("{label} original_hex: {e}"))?;
        let patched = parse_hex_bytes(&h.patched_hex)
            .map_err(|e| format!("{label} patched_hex: {e}"))?;
        if original.len() != patched.len() {
            return Err(format!(
                "{label}: original_hex ({} B) and patched_hex ({} B) must have identical lengths.",
                original.len(),
                patched.len()
            ));
        }
        if original == patched {
            return Err(format!(
                "{label}: original_hex and patched_hex are identical (no-op hunk)."
            ));
        }
        parsed.push(ParsedHunk {
            label,
            offset,
            original,
            patched,
        });
    }

    // Check for overlapping hunks
    let mut ranges: Vec<(usize, usize, &str)> = parsed
        .iter()
        .map(|h| (h.offset, h.offset.saturating_add(h.original.len()), h.label.as_str()))
        .collect();
    ranges.sort_by_key(|r| r.0);
    for win in ranges.windows(2) {
        if win[0].1 > win[1].0 {
            return Err(format!(
                "Overlapping patch hunks: '{}' (ends 0x{:X}) overlaps '{}' (starts 0x{:X}).",
                win[0].2, win[0].1, win[1].2, win[1].0
            ));
        }
    }

    Ok(parsed)
}

/// Strictly verify a binary against a [`BinaryPatchSpec`] in memory without modifying bytes.
pub fn verify_patch_bytes(bin: &[u8], spec: &BinaryPatchSpec) -> Result<PatchReport, String> {
    let parsed_hunks = parse_and_validate_spec(spec)?;
    let info = inspect_ms45_binary(bin);
    let input_sha256 = sha256_hex(bin);

    let mut blockers = Vec::new();
    let mut warnings = Vec::new();

    if info.was_byte_swapped {
        blockers.push(
            "Target binary is 16-bit BDM byte-swapped — normalize endianness before patching."
                .to_string(),
        );
    }

    if let Some(expected_sz) = spec.expected_bin_size {
        if bin.len() != expected_sz {
            blockers.push(format!(
                "Binary size mismatch: file is {} bytes, patch requires exactly {} bytes.",
                bin.len(),
                expected_sz
            ));
        }
    }

    if let Some(ref exp_osid) = spec.expected_osid {
        let want = exp_osid.trim().to_ascii_uppercase();
        if !want.is_empty() {
            match &info.osid {
                Some(found) if found.trim().to_ascii_uppercase() == want => {}
                Some(found) => blockers.push(format!(
                    "OSID mismatch: binary is '{}', patch requires '{}'.",
                    found, want
                )),
                None => blockers.push(format!(
                    "OSID mismatch: no OSID detected in binary, patch requires '{}'.",
                    want
                )),
            }
        }
    }

    if let Some(ref exp_var) = spec.target_variant {
        let want = exp_var.trim().to_ascii_uppercase();
        if !want.is_empty() && !info.variant.to_ascii_uppercase().contains(&want) {
            warnings.push(format!(
                "Detected variant '{}' does not explicitly contain target_variant '{}'.",
                info.variant, exp_var
            ));
        }
    }

    let mut audits = Vec::with_capacity(parsed_hunks.len());
    let mut all_orig = true;
    let mut all_patched = true;

    for h in &parsed_hunks {
        let end = h.offset.checked_add(h.original.len());
        let (status, actual_hex) = match end {
            Some(e) if e <= bin.len() => {
                let slice = &bin[h.offset..e];
                let st = if slice == h.original.as_slice() {
                    all_patched = false;
                    HunkStatus::MatchesOriginal
                } else if slice == h.patched.as_slice() {
                    all_orig = false;
                    HunkStatus::AlreadyPatched
                } else {
                    all_orig = false;
                    all_patched = false;
                    blockers.push(format!(
                        "{} at 0x{:06X}: actual bytes [{}] match neither original [{}] nor patched [{}].",
                        h.label,
                        h.offset,
                        format_hex_bytes(slice),
                        format_hex_bytes(&h.original),
                        format_hex_bytes(&h.patched)
                    ));
                    HunkStatus::Mismatch
                };
                (st, format_hex_bytes(slice))
            }
            _ => {
                all_orig = false;
                all_patched = false;
                blockers.push(format!(
                    "{} at 0x{:06X} ({} B) exceeds binary size ({} B).",
                    h.label,
                    h.offset,
                    h.original.len(),
                    bin.len()
                ));
                (HunkStatus::OutOfBounds, "<out of bounds>".to_string())
            }
        };

        audits.push(HunkAudit {
            label: h.label.clone(),
            offset: h.offset,
            offset_hex: format!("0x{:06X}", h.offset),
            length: h.original.len(),
            status,
            expected_original_hex: format_hex_bytes(&h.original),
            expected_patched_hex: format_hex_bytes(&h.patched),
            actual_hex,
        });
    }

    if !all_orig && !all_patched && blockers.is_empty() {
        blockers.push(
            "Mixed patch state: some hunks match original bytes and others match patched bytes — refusing to modify."
                .to_string(),
        );
    }

    let state = if !blockers.is_empty() {
        PatchState::Blocked
    } else if all_orig {
        PatchState::ReadyToApply
    } else if all_patched {
        PatchState::AlreadyApplied
    } else {
        PatchState::Blocked
    };

    Ok(PatchReport {
        action: "verify".to_string(),
        succeeded: state != PatchState::Blocked,
        state,
        patch_name: spec.name.clone(),
        detected_variant: info.variant,
        detected_osid: info.osid,
        bin_size_bytes: bin.len(),
        input_sha256,
        output_sha256: None,
        backup_path: None,
        output_path: None,
        hunks: audits,
        blockers,
        warnings,
    })
}

/// Apply a verified patch in memory (refuses unless `state == ReadyToApply`).
pub fn apply_patch_bytes(bin: &[u8], spec: &BinaryPatchSpec) -> Result<(Vec<u8>, PatchReport), String> {
    let mut rep = verify_patch_bytes(bin, spec)?;
    rep.action = "apply".to_string();
    if rep.state != PatchState::ReadyToApply {
        if rep.state == PatchState::AlreadyApplied {
            rep.blockers
                .push("Patch is already applied to this binary (use Revert to restore original bytes).".to_string());
        }
        rep.succeeded = false;
        rep.state = PatchState::Blocked;
        return Ok((Vec::new(), rep));
    }

    let parsed = parse_and_validate_spec(spec)?;
    let mut out = bin.to_vec();
    for h in &parsed {
        out[h.offset..h.offset + h.patched.len()].copy_from_slice(&h.patched);
    }
    rep.output_sha256 = Some(sha256_hex(&out));
    rep.state = PatchState::AlreadyApplied;
    rep.succeeded = true;
    Ok((out, rep))
}

/// Revert a previously applied patch in memory (refuses unless `state == AlreadyApplied`).
pub fn revert_patch_bytes(bin: &[u8], spec: &BinaryPatchSpec) -> Result<(Vec<u8>, PatchReport), String> {
    let mut rep = verify_patch_bytes(bin, spec)?;
    rep.action = "revert".to_string();
    if rep.state != PatchState::AlreadyApplied {
        if rep.state == PatchState::ReadyToApply {
            rep.blockers
                .push("Binary already matches stock original bytes — nothing to revert.".to_string());
        }
        rep.succeeded = false;
        rep.state = PatchState::Blocked;
        return Ok((Vec::new(), rep));
    }

    let parsed = parse_and_validate_spec(spec)?;
    let mut out = bin.to_vec();
    for h in &parsed {
        out[h.offset..h.offset + h.original.len()].copy_from_slice(&h.original);
    }
    rep.output_sha256 = Some(sha256_hex(&out));
    rep.state = PatchState::ReadyToApply;
    rep.succeeded = true;
    Ok((out, rep))
}

fn default_backup_path(bin_path: &str, sha256: &str) -> PathBuf {
    let p = Path::new(bin_path);
    let short_hash = &sha256[..sha256.len().min(8)];
    let file_name = p
        .file_name()
        .and_then(|n| n.to_str())
        .unwrap_or("binary.bin");
    let bak_name = format!("{file_name}.stock.{short_hash}.bak");
    match p.parent() {
        Some(parent) if !parent.as_os_str().is_empty() => parent.join(bak_name),
        _ => PathBuf::from(bak_name),
    }
}

fn ensure_parent_dir(path: &Path) -> Result<(), String> {
    if let Some(parent) = path.parent() {
        if !parent.as_os_str().is_empty() {
            std::fs::create_dir_all(parent).map_err(|e| {
                format!("Failed to create directory '{}': {e}", parent.display())
            })?;
        }
    }
    Ok(())
}

/// File-backed read-only patch verification.
pub fn verify_patch_file(bin_path: &str, patch_json: &str) -> Result<PatchReport, String> {
    let spec: BinaryPatchSpec = serde_json::from_str(patch_json)
        .map_err(|e| format!("Invalid patch JSON: {e}"))?;
    let bytes = std::fs::read(bin_path)
        .map_err(|e| format!("Failed to read binary '{bin_path}': {e}"))?;
    verify_patch_bytes(&bytes, &spec)
}

/// File-backed strict patch apply: creates & verifies `.bak` backup before writing `output_path`.
pub fn apply_patch_file(
    bin_path: &str,
    output_path: &str,
    backup_path: Option<&str>,
    patch_json: &str,
) -> Result<PatchReport, String> {
    let spec: BinaryPatchSpec = serde_json::from_str(patch_json)
        .map_err(|e| format!("Invalid patch JSON: {e}"))?;
    let bytes = std::fs::read(bin_path)
        .map_err(|e| format!("Failed to read binary '{bin_path}': {e}"))?;
    let (patched, mut rep) = apply_patch_bytes(&bytes, &spec)?;
    if !rep.succeeded {
        return Ok(rep);
    }

    // Write & verify automatic stock backup first
    let bak_pb = match backup_path.map(str::trim).filter(|s| !s.is_empty()) {
        Some(custom) => PathBuf::from(custom),
        None => default_backup_path(bin_path, &rep.input_sha256),
    };
    ensure_parent_dir(&bak_pb)?;
    if !bak_pb.exists() {
        std::fs::write(&bak_pb, &bytes).map_err(|e| {
            format!("Failed to write stock backup '{}': {e}", bak_pb.display())
        })?;
    }
    let bak_verify = std::fs::read(&bak_pb).map_err(|e| {
        format!("Failed to verify stock backup '{}': {e}", bak_pb.display())
    })?;
    if sha256_hex(&bak_verify) != rep.input_sha256 {
        return Err(format!(
            "Existing backup '{}' SHA-256 does not match input binary — specify a fresh backup path.",
            bak_pb.display()
        ));
    }

    let out_pb = PathBuf::from(output_path.trim());
    if out_pb.as_os_str().is_empty() {
        return Err("Output path cannot be empty.".to_string());
    }
    ensure_parent_dir(&out_pb)?;
    std::fs::write(&out_pb, &patched).map_err(|e| {
        format!("Failed to write patched binary '{}': {e}", out_pb.display())
    })?;

    rep.backup_path = Some(bak_pb.display().to_string());
    rep.output_path = Some(out_pb.display().to_string());
    Ok(rep)
}

/// File-backed strict patch revert: refuses unless every hunk matches `patched_hex`.
pub fn revert_patch_file(
    bin_path: &str,
    output_path: &str,
    patch_json: &str,
) -> Result<PatchReport, String> {
    let spec: BinaryPatchSpec = serde_json::from_str(patch_json)
        .map_err(|e| format!("Invalid patch JSON: {e}"))?;
    let bytes = std::fs::read(bin_path)
        .map_err(|e| format!("Failed to read binary '{bin_path}': {e}"))?;
    let (reverted, mut rep) = revert_patch_bytes(&bytes, &spec)?;
    if !rep.succeeded {
        return Ok(rep);
    }

    let out_pb = PathBuf::from(output_path.trim());
    if out_pb.as_os_str().is_empty() {
        return Err("Output path cannot be empty.".to_string());
    }
    ensure_parent_dir(&out_pb)?;
    std::fs::write(&out_pb, &reverted).map_err(|e| {
        format!("Failed to write reverted binary '{}': {e}", out_pb.display())
    })?;

    rep.output_path = Some(out_pb.display().to_string());
    Ok(rep)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::protocol::ms45_bin::FULL_FLASH_SIZE;

    fn make_ms45_bin(osid: &[u8]) -> Vec<u8> {
        let mut buf = vec![0xFFu8; FULL_FLASH_SIZE];
        buf[0x40000..0x40000 + osid.len()].copy_from_slice(osid);
        buf[0x40020..0x40026].copy_from_slice(b"MS45.0");
        buf[0x40100..0x40104].copy_from_slice(&[0x11, 0x22, 0x33, 0x44]);
        buf[0x40200..0x40202].copy_from_slice(&[0x55, 0x66]);
        buf
    }

    fn sample_spec() -> BinaryPatchSpec {
        BinaryPatchSpec {
            schema_version: 1,
            name: "Synthetic MS45.0 Calibration Switch Test".to_string(),
            description: Some("Unit-test patch spec".to_string()),
            target_variant: Some("MS45.0".to_string()),
            expected_osid: Some("4560BN00".to_string()),
            expected_bin_size: Some(FULL_FLASH_SIZE),
            hunks: vec![
                BinaryPatchHunk {
                    label: "Switch A".to_string(),
                    offset: "0x040100".to_string(),
                    original_hex: "11 22 33 44".to_string(),
                    patched_hex: "AA BB CC DD".to_string(),
                },
                BinaryPatchHunk {
                    label: "Switch B".to_string(),
                    offset: "0x040200".to_string(),
                    original_hex: "55 66".to_string(),
                    patched_hex: "77 88".to_string(),
                },
            ],
        }
    }

    #[test]
    fn verify_apply_and_revert_roundtrip_restores_exact_sha256() {
        let stock = make_ms45_bin(b"4560BN00");
        let stock_sha = sha256_hex(&stock);
        let spec = sample_spec();

        let v = verify_patch_bytes(&stock, &spec).unwrap();
        assert!(v.succeeded);
        assert_eq!(v.state, PatchState::ReadyToApply);
        assert_eq!(v.detected_osid.as_deref(), Some("4560BN00"));

        let (patched, app) = apply_patch_bytes(&stock, &spec).unwrap();
        assert!(app.succeeded);
        assert_eq!(app.state, PatchState::AlreadyApplied);
        assert_eq!(&patched[0x40100..0x40104], &[0xAA, 0xBB, 0xCC, 0xDD]);
        assert_eq!(&patched[0x40200..0x40202], &[0x77, 0x88]);
        assert_ne!(app.output_sha256.as_deref(), Some(stock_sha.as_str()));

        let (reverted, rev) = revert_patch_bytes(&patched, &spec).unwrap();
        assert!(rev.succeeded);
        assert_eq!(rev.state, PatchState::ReadyToApply);
        assert_eq!(rev.output_sha256.as_deref(), Some(stock_sha.as_str()));
        assert_eq!(reverted, stock);
    }

    #[test]
    fn blocks_on_osid_mismatch() {
        let stock = make_ms45_bin(b"4560BO00");
        let spec = sample_spec(); // expects 4560BN00
        let (out, rep) = apply_patch_bytes(&stock, &spec).unwrap();
        assert!(!rep.succeeded);
        assert_eq!(rep.state, PatchState::Blocked);
        assert!(out.is_empty());
        assert!(rep.blockers.iter().any(|b| b.contains("OSID mismatch")));
    }

    #[test]
    fn blocks_on_single_byte_pre_match_mismatch() {
        let mut stock = make_ms45_bin(b"4560BN00");
        stock[0x40103] = 0x99; // 1 byte differs from expected 0x44
        let spec = sample_spec();
        let (out, rep) = apply_patch_bytes(&stock, &spec).unwrap();
        assert!(!rep.succeeded);
        assert_eq!(rep.state, PatchState::Blocked);
        assert!(out.is_empty());
        assert_eq!(rep.hunks[0].status, HunkStatus::Mismatch);
    }

    #[test]
    fn blocks_overlapping_and_mismatched_length_hunks() {
        let mut spec = sample_spec();
        spec.hunks[1].offset = "0x040102".to_string(); // overlaps 0x040100..0x040104
        let err = verify_patch_bytes(&make_ms45_bin(b"4560BN00"), &spec).unwrap_err();
        assert!(err.contains("Overlapping patch hunks"));

        let mut bad_len = sample_spec();
        bad_len.hunks[0].patched_hex = "AA BB".to_string();
        let err2 = verify_patch_bytes(&make_ms45_bin(b"4560BN00"), &bad_len).unwrap_err();
        assert!(err2.contains("identical lengths"));
    }

    #[test]
    fn revert_refuses_when_file_is_still_stock() {
        let stock = make_ms45_bin(b"4560BN00");
        let spec = sample_spec();
        let (out, rep) = revert_patch_bytes(&stock, &spec).unwrap();
        assert!(!rep.succeeded);
        assert_eq!(rep.state, PatchState::Blocked);
        assert!(out.is_empty());
        assert!(rep.blockers.iter().any(|b| b.contains("nothing to revert")));
    }

    #[test]
    fn apply_patch_file_creates_verified_backup_and_reverts_cleanly() {
        let dir = std::env::temp_dir().join(format!(
            "beemuu-bin-patcher-test-{}",
            std::process::id()
        ));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();

        let stock_path = dir.join("stock.bin");
        let patched_path = dir.join("patched.bin");
        let reverted_path = dir.join("reverted.bin");

        let stock = make_ms45_bin(b"4560BN00");
        std::fs::write(&stock_path, &stock).unwrap();
        let json = serde_json::to_string(&sample_spec()).unwrap();

        let app = apply_patch_file(
            stock_path.to_str().unwrap(),
            patched_path.to_str().unwrap(),
            None,
            &json,
        )
        .unwrap();
        assert!(app.succeeded);
        let bak = PathBuf::from(app.backup_path.as_ref().unwrap());
        assert!(bak.exists());
        assert_eq!(std::fs::read(&bak).unwrap(), stock);

        let rev = revert_patch_file(
            patched_path.to_str().unwrap(),
            reverted_path.to_str().unwrap(),
            &json,
        )
        .unwrap();
        assert!(rev.succeeded);
        assert_eq!(std::fs::read(&reverted_path).unwrap(), stock);

        let _ = std::fs::remove_dir_all(&dir);
    }
}
