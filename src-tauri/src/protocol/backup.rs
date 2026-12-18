//! Immutable stock/calibration flash backup vault with FIPS 180-4 SHA-256 verification.
//!
//! Zero external crate dependencies: computes SHA-256 in pure Rust, writes each
//! `.bin` dump and its `.json` manifest with `create_new(true)` (never
//! overwriting an existing backup), and marks both files read-only on disk.

use serde::{Deserialize, Serialize};
use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

/// Metadata stored alongside each immutable `.bin` backup in the vault.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct BackupRecord {
    pub id: String,
    pub created_utc: String,
    pub vin: Option<String>,
    pub ecu_address: u8,
    pub label: String,
    pub start_addr: u32,
    pub size_bytes: usize,
    pub sha256: String,
    pub bin_filename: String,
    pub is_stock: bool,
}

/// Result of re-hashing a stored `.bin` against its sidecar manifest.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct BackupVerification {
    pub id: String,
    pub valid: bool,
    pub expected_sha256: String,
    pub actual_sha256: String,
    pub size_bytes: usize,
    pub read_only: bool,
}

/// Input metadata when saving a new memory dump to the vault.
#[derive(Debug, Clone)]
pub struct BackupInput {
    pub vin: Option<String>,
    pub ecu_address: u8,
    pub label: String,
    pub start_addr: u32,
    pub is_stock: bool,
    /// Optional explicit ID override (used by tests); when `None`, an ID is generated.
    pub explicit_id: Option<String>,
}

/// Default vault directory: `<home>/beeemuu-exports/flash-vault`.
pub fn default_vault_dir() -> Result<PathBuf, String> {
    let home = std::env::var("USERPROFILE")
        .or_else(|_| std::env::var("HOME"))
        .map_err(|_| "Could not locate home directory".to_string())?;
    Ok(Path::new(&home).join("beeemuu-exports").join("flash-vault"))
}

/// Compute lowercase 64-character FIPS 180-4 SHA-256 hex digest.
pub fn sha256_hex(data: &[u8]) -> String {
    const K: [u32; 64] = [
        0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
        0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
        0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
        0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
        0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
        0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
        0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
        0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
    ];

    let mut h: [u32; 8] = [
        0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
        0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
    ];

    let bit_len = (data.len() as u64) * 8;
    let mut msg = Vec::with_capacity(((data.len() + 9 + 63) / 64) * 64);
    msg.extend_from_slice(data);
    msg.push(0x80);
    while (msg.len() % 64) != 56 {
        msg.push(0x00);
    }
    msg.extend_from_slice(&bit_len.to_be_bytes());

    for chunk in msg.chunks_exact(64) {
        let mut w = [0u32; 64];
        for (i, word) in chunk.chunks_exact(4).enumerate() {
            w[i] = u32::from_be_bytes([word[0], word[1], word[2], word[3]]);
        }
        for i in 16..64 {
            let s0 = w[i - 15].rotate_right(7) ^ w[i - 15].rotate_right(18) ^ (w[i - 15] >> 3);
            let s1 = w[i - 2].rotate_right(17) ^ w[i - 2].rotate_right(19) ^ (w[i - 2] >> 10);
            w[i] = w[i - 16]
                .wrapping_add(s0)
                .wrapping_add(w[i - 7])
                .wrapping_add(s1);
        }

        let [mut a, mut b, mut c, mut d, mut e, mut f, mut g, mut hh] = h;
        for i in 0..64 {
            let s1 = e.rotate_right(6) ^ e.rotate_right(11) ^ e.rotate_right(25);
            let ch = (e & f) ^ ((!e) & g);
            let temp1 = hh
                .wrapping_add(s1)
                .wrapping_add(ch)
                .wrapping_add(K[i])
                .wrapping_add(w[i]);
            let s0 = a.rotate_right(2) ^ a.rotate_right(13) ^ a.rotate_right(22);
            let maj = (a & b) ^ (a & c) ^ (b & c);
            let temp2 = s0.wrapping_add(maj);

            hh = g;
            g = f;
            f = e;
            e = d.wrapping_add(temp1);
            d = c;
            c = b;
            b = a;
            a = temp1.wrapping_add(temp2);
        }

        h[0] = h[0].wrapping_add(a);
        h[1] = h[1].wrapping_add(b);
        h[2] = h[2].wrapping_add(c);
        h[3] = h[3].wrapping_add(d);
        h[4] = h[4].wrapping_add(e);
        h[5] = h[5].wrapping_add(f);
        h[6] = h[6].wrapping_add(g);
        h[7] = h[7].wrapping_add(hh);
    }

    let mut hex = String::with_capacity(64);
    for word in h {
        hex.push_str(&format!("{word:08x}"));
    }
    hex
}

fn sanitize_token(s: &str) -> String {
    let cleaned: String = s
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() || c == '-' || c == '_' { c } else { '_' })
        .collect();
    let trimmed = cleaned.trim_matches('_');
    if trimmed.is_empty() { "dump".to_string() } else { trimmed.to_string() }
}

fn now_unix_secs() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

fn write_readonly_new(path: &Path, bytes: &[u8]) -> Result<(), String> {
    let mut file = OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(path)
        .map_err(|e| format!("Failed to create immutable file {}: {e}", path.display()))?;
    file.write_all(bytes)
        .map_err(|e| format!("Failed to write {}: {e}", path.display()))?;
    file.sync_all()
        .map_err(|e| format!("Failed to sync {}: {e}", path.display()))?;
    let mut perms = fs::metadata(path)
        .map_err(|e| format!("Failed to read metadata for {}: {e}", path.display()))?
        .permissions();
    perms.set_readonly(true);
    fs::set_permissions(path, perms)
        .map_err(|e| format!("Failed to mark {} read-only: {e}", path.display()))?;
    Ok(())
}

/// Save a memory dump into `vault_dir` as an immutable read-only `.bin` + `.json` pair.
pub fn save_immutable_backup(
    vault_dir: &Path,
    input: BackupInput,
    bytes: &[u8],
) -> Result<BackupRecord, String> {
    if bytes.is_empty() {
        return Err("Refusing to store an empty flash backup".to_string());
    }
    fs::create_dir_all(vault_dir)
        .map_err(|e| format!("Could not create vault directory {}: {e}", vault_dir.display()))?;

    let sha256 = sha256_hex(bytes);
    let ts = now_unix_secs();
    let id = match input.explicit_id {
        Some(custom) => sanitize_token(&custom),
        None => {
            let vin_part = input
                .vin
                .as_deref()
                .map(sanitize_token)
                .unwrap_or_else(|| "UNKNOWNVIN".to_string());
            let lbl_part = sanitize_token(&input.label);
            format!("{ts}_{vin_part}_{lbl_part}_{}", &sha256[..8])
        }
    };

    let bin_filename = format!("{id}.bin");
    let json_filename = format!("{id}.json");
    let record = BackupRecord {
        id: id.clone(),
        created_utc: format!("unix:{ts}"),
        vin: input.vin,
        ecu_address: input.ecu_address,
        label: input.label,
        start_addr: input.start_addr,
        size_bytes: bytes.len(),
        sha256,
        bin_filename: bin_filename.clone(),
        is_stock: input.is_stock,
    };

    let json_bytes = serde_json::to_vec_pretty(&record)
        .map_err(|e| format!("Failed to serialize backup manifest: {e}"))?;

    write_readonly_new(&vault_dir.join(&bin_filename), bytes)?;
    write_readonly_new(&vault_dir.join(&json_filename), &json_bytes)?;
    Ok(record)
}

/// List all backup manifests stored in `vault_dir`, sorted newest-first by ID.
pub fn list_backups(vault_dir: &Path) -> Result<Vec<BackupRecord>, String> {
    if !vault_dir.exists() {
        return Ok(Vec::new());
    }
    let mut records = Vec::new();
    let entries = fs::read_dir(vault_dir)
        .map_err(|e| format!("Failed to read vault {}: {e}", vault_dir.display()))?;
    for entry in entries.flatten() {
        let path = entry.path();
        if path.extension().and_then(|s| s.to_str()) != Some("json") {
            continue;
        }
        if let Ok(raw) = fs::read_to_string(&path) {
            if let Ok(rec) = serde_json::from_str::<BackupRecord>(&raw) {
                records.push(rec);
            }
        }
    }
    records.sort_by(|a, b| b.id.cmp(&a.id));
    Ok(records)
}

/// Verify a stored backup by re-hashing its `.bin` against the `.json` manifest.
pub fn verify_backup(vault_dir: &Path, id: &str) -> Result<BackupVerification, String> {
    let safe_id = sanitize_token(id);
    let json_path = vault_dir.join(format!("{safe_id}.json"));
    let manifest_raw = fs::read_to_string(&json_path)
        .map_err(|e| format!("Backup manifest not found for '{safe_id}': {e}"))?;
    let rec: BackupRecord = serde_json::from_str(&manifest_raw)
        .map_err(|e| format!("Corrupt backup manifest for '{safe_id}': {e}"))?;

    let bin_path = vault_dir.join(&rec.bin_filename);
    let bytes = fs::read(&bin_path)
        .map_err(|e| format!("Backup binary not found for '{safe_id}': {e}"))?;
    let actual_sha256 = sha256_hex(&bytes);
    let read_only = fs::metadata(&bin_path)
        .map(|m| m.permissions().readonly())
        .unwrap_or(false);
    let valid = bytes.len() == rec.size_bytes && actual_sha256 == rec.sha256;

    Ok(BackupVerification {
        id: rec.id,
        valid,
        expected_sha256: rec.sha256,
        actual_sha256,
        size_bytes: bytes.len(),
        read_only,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn temp_vault(tag: &str) -> PathBuf {
        let dir = std::env::temp_dir().join(format!("beemuu_vault_{tag}_{}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);
        dir
    }

    #[test]
    fn sha256_matches_nist_vectors() {
        assert_eq!(
            sha256_hex(b""),
            "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
        );
        assert_eq!(
            sha256_hex(b"abc"),
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
        );
    }

    #[test]
    fn save_list_and_verify_immutable_backup() {
        let dir = temp_vault("roundtrip");
        let payload = vec![0xDE, 0xAD, 0xBE, 0xEF, 0x45, 0x00];
        let rec = save_immutable_backup(
            &dir,
            BackupInput {
                vin: Some("4USBT53505LS12345".into()),
                ecu_address: 0x12,
                label: "ms45_partial_128k".into(),
                start_addr: 0x0008_0000,
                is_stock: true,
                explicit_id: Some("test_stock_backup".into()),
            },
            &payload,
        )
        .unwrap();

        assert_eq!(rec.size_bytes, payload.len());
        assert_eq!(rec.sha256, sha256_hex(&payload));
        assert!(rec.is_stock);

        let listed = list_backups(&dir).unwrap();
        assert_eq!(listed.len(), 1);
        assert_eq!(listed[0].id, "test_stock_backup");

        let ver = verify_backup(&dir, "test_stock_backup").unwrap();
        assert!(ver.valid);
        assert!(ver.read_only);
        assert_eq!(ver.expected_sha256, ver.actual_sha256);

        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn save_refuses_overwrite_of_existing_backup() {
        let dir = temp_vault("no_overwrite");
        let input = BackupInput {
            vin: None,
            ecu_address: 0x12,
            label: "ms45".into(),
            start_addr: 0x0008_0000,
            is_stock: true,
            explicit_id: Some("immutable_one".into()),
        };
        save_immutable_backup(&dir, input.clone(), b"stock-bytes").unwrap();
        let err = save_immutable_backup(&dir, input, b"new-bytes").unwrap_err();
        assert!(err.contains("Failed to create immutable file"), "unexpected: {err}");

        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn verify_detects_tampered_binary() {
        let dir = temp_vault("tamper");
        save_immutable_backup(
            &dir,
            BackupInput {
                vin: None,
                ecu_address: 0x12,
                label: "ms45".into(),
                start_addr: 0x0008_0000,
                is_stock: true,
                explicit_id: Some("tamper_test".into()),
            },
            b"original-ms45-bin",
        )
        .unwrap();

        let bin_path = dir.join("tamper_test.bin");
        let mut perms = fs::metadata(&bin_path).unwrap().permissions();
        perms.set_readonly(false);
        fs::set_permissions(&bin_path, perms).unwrap();
        fs::write(&bin_path, b"corrupted-ms45-bin").unwrap();

        let ver = verify_backup(&dir, "tamper_test").unwrap();
        assert!(!ver.valid);
        assert_ne!(ver.expected_sha256, ver.actual_sha256);

        let _ = fs::remove_dir_all(&dir);
    }
}
