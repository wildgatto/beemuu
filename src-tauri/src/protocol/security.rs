//! UDS / KWP2000 SecurityAccess (service 0x27) — pluggable seed→key registry.
//!
//! This module separates *policy* (which key-generation algorithm belongs to
//! which ECU) from *mechanism* (the seed/key request exchange over the bus).
//!
//! ## Registering an algorithm
//!
//! A `KeyFn` takes the module's seed bytes and returns the key bytes. Register
//! per ECU address + security level, or install a default that applies to any
//! address at a given level:
//!
//! ```ignore
//! use crate::protocol::security::{registry, algo, ms45};
//!
//! // Exact: MS45 DME (0x12), programming level 0x03 uses your own KeyFn.
//! ms45::register_key_fn(ms45::LEVEL_PROGRAMMING, Box::new(|seed| my_dme_key(seed)));
//!
//! // Fallback for any ECU at level 0x01 (e.g. the simulator).
//! registry().register_default(0x01, algo::xor_u32(0x5AA5_1234));
//! ```
//!
//! Real BMW seed/key algorithms are proprietary and undisclosed; supply your
//! own `KeyFn` from your own sources. The `algo` submodule only provides
//! generic building blocks (XOR, additive, rotate, parameterized LFSR, static
//! test vectors) and the simulator's key.

use crate::transport::Transport;
use std::collections::HashMap;
use std::sync::{OnceLock, RwLock};

/// Rich error returned by the security exchange so the UI can show NRC-aware messages.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct SecurityError {
    pub nrc: Option<u8>,
    pub message: String,
}

impl std::fmt::Display for SecurityError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "{}", self.message)
    }
}

/// Seed bytes in, key bytes out. Boxed so plain `fn`s and stateful closures
/// both work; `Send + Sync` so the registry can be a process-global.
pub type KeyFn = Box<dyn Fn(&[u8]) -> Vec<u8> + Send + Sync>;

/// Lookup key: `None` address = default for that level.
type Slot = (Option<u8>, u8);

/// Process-wide registry of key-generation algorithms.
pub struct SecurityRegistry {
    map: RwLock<HashMap<Slot, KeyFn>>,
}

impl SecurityRegistry {
    fn new() -> Self {
        Self { map: RwLock::new(HashMap::new()) }
    }

    /// Register an algorithm for a specific ECU address and security level.
    pub fn register_for(&self, address: u8, level: u8, f: KeyFn) {
        self.map.write().unwrap().insert((Some(address), level), f);
    }

    /// Register a fallback used for any address at this level when no exact
    /// entry exists.
    pub fn register_default(&self, level: u8, f: KeyFn) {
        self.map.write().unwrap().insert((None, level), f);
    }

    /// True if an exact ECU-specific algorithm is registered for `address` + `level`.
    pub fn has_exact(&self, address: u8, level: u8) -> bool {
        let m = self.map.read().unwrap();
        m.contains_key(&(Some(address), level))
    }

    /// True if some algorithm (exact or default) can serve this address+level.
    pub fn has(&self, address: u8, level: u8) -> bool {
        let m = self.map.read().unwrap();
        m.contains_key(&(Some(address), level)) || m.contains_key(&(None, level))
    }

    /// Compute the key for `seed`, preferring an exact ECU match over the
    /// level default. Returns `None` if nothing is registered.
    pub fn generate(&self, address: u8, level: u8, seed: &[u8]) -> Option<Vec<u8>> {
        let m = self.map.read().unwrap();
        let f = m
            .get(&(Some(address), level))
            .or_else(|| m.get(&(None, level)))?;
        Some(f(seed))
    }
}

/// The global registry. On first use it installs the simulator's default so
/// the built-in virtual ECU can be unlocked out of the box. Add your own
/// entries at startup (see `lib.rs`).
pub fn registry() -> &'static SecurityRegistry {
    static REG: OnceLock<SecurityRegistry> = OnceLock::new();
    REG.get_or_init(|| {
        let r = SecurityRegistry::new();
        // Simulator uses seed XOR 0x5AA51234 at level 0x01.
        r.register_default(0x01, algo::xor_u32(0x5AA5_1234));
        r
    })
}

/// Outcome of a `requestSeed` (`27 <level>`) probe.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum SeedResponse {
    /// Raw seed bytes returned by the ECU.
    Seed(Vec<u8>),
    /// Module reported it was already unlocked (seed came back all-zero).
    AlreadyUnlocked,
}

/// Outcome of an unlock attempt.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Unlock {
    /// Key accepted, security granted.
    Granted,
    /// Module reported it was already unlocked (seed came back all-zero).
    AlreadyUnlocked,
}

const REQUEST_SEED: u8 = 0x27;
const POS_RESPONSE: u8 = 0x67;
const NEG_RESPONSE: u8 = 0x7F;

fn validate_request_seed_level(level: u8) -> Result<u8, SecurityError> {
    if level % 2 == 0 || level == 0xFF {
        return Err(SecurityError {
            nrc: None,
            message: format!(
                "Security level 0x{level:02X} must be an odd requestSeed sub-function (0x01..0x7D)"
            ),
        });
    }
    Ok(level + 1)
}

/// Read-only `requestSeed` (`27 <level>`). Returns either `Seed(bytes)` or
/// `AlreadyUnlocked` (ISO 14229/14230 all-zero seed).
pub fn request_seed(
    t: &mut dyn Transport,
    address: u8,
    level: u8,
) -> Result<SeedResponse, SecurityError> {
    validate_request_seed_level(level)?;
    let seed_resp = exchange(t, address, &[REQUEST_SEED, level])?;
    if seed_resp.first() != Some(&POS_RESPONSE) || seed_resp.len() < 2 || seed_resp[1] != level {
        return Err(SecurityError {
            nrc: None,
            message: format!("Malformed seed response: {:02X?}", seed_resp),
        });
    }
    let seed = &seed_resp[2..];
    if !seed.is_empty() && seed.iter().all(|&b| b == 0) {
        return Ok(SeedResponse::AlreadyUnlocked);
    }
    Ok(SeedResponse::Seed(seed.to_vec()))
}

/// Send the computed key (`27 <level+1> <key...>`) for a previously requested seed.
pub fn send_key(
    t: &mut dyn Transport,
    address: u8,
    level: u8,
    key: &[u8],
) -> Result<Unlock, SecurityError> {
    let send_key_sub = validate_request_seed_level(level)?;
    let mut req = Vec::with_capacity(2 + key.len());
    req.push(REQUEST_SEED);
    req.push(send_key_sub);
    req.extend_from_slice(key);
    let key_resp = exchange(t, address, &req)?;
    if key_resp.first() == Some(&POS_RESPONSE)
        && (key_resp.len() < 2 || key_resp[1] == send_key_sub)
    {
        Ok(Unlock::Granted)
    } else {
        Err(SecurityError {
            nrc: None,
            message: format!("sendKey not accepted: {:02X?}", key_resp),
        })
    }
}

/// Perform the full seed/key exchange using an explicit `key_fn` closure
/// without reading from or mutating the global `SecurityRegistry`.
pub fn unlock_with_fn(
    t: &mut dyn Transport,
    address: u8,
    level: u8,
    key_fn: &dyn Fn(&[u8]) -> Vec<u8>,
) -> Result<Unlock, SecurityError> {
    let seed = match request_seed(t, address, level)? {
        SeedResponse::AlreadyUnlocked => return Ok(Unlock::AlreadyUnlocked),
        SeedResponse::Seed(s) => s,
    };
    let key = key_fn(&seed);
    send_key(t, address, level, &key)
}

/// Perform the full seed/key exchange for `address` at `level`.
///
/// `level` is the *requestSeed* sub-function (odd, e.g. 0x01/0x03/0x11); the
/// matching *sendKey* sub-function is `level + 1` per ISO 14229/14230. The key
/// is produced by whatever `KeyFn` the registry holds for this address+level.
pub fn unlock(t: &mut dyn Transport, address: u8, level: u8) -> Result<Unlock, SecurityError> {
    validate_request_seed_level(level)?;
    if !registry().has(address, level) {
        return Err(SecurityError {
            nrc: None,
            message: format!(
                "No key algorithm registered for ECU 0x{address:02X} level 0x{level:02X}.                  Register one via security::registry().register_for(..)."
            ),
        });
    }

    let seed = match request_seed(t, address, level)? {
        SeedResponse::AlreadyUnlocked => return Ok(Unlock::AlreadyUnlocked),
        SeedResponse::Seed(s) => s,
    };

    let key = registry()
        .generate(address, level, &seed)
        .ok_or_else(|| SecurityError {
            nrc: None,
            message: "Key algorithm vanished from registry".to_string(),
        })?;

    send_key(t, address, level, &key)
}

/// Enter a KWP2000/UDS diagnostic session (`10 <session>`) and immediately
/// perform SecurityAccess (`27 <level>`) using `key_fn`.
pub fn unlock_with_session_and_fn(
    t: &mut dyn Transport,
    address: u8,
    session: u8,
    level: u8,
    key_fn: &dyn Fn(&[u8]) -> Vec<u8>,
) -> Result<Unlock, SecurityError> {
    super::set_session(t, address, session).map_err(|msg| SecurityError {
        nrc: super::nrc_from_error(&msg).map(|(_, n)| n),
        message: format!("Session 0x{session:02X} rejected: {msg}"),
    })?;
    unlock_with_fn(t, address, level, key_fn)
}

/// Enter a KWP2000/UDS diagnostic session (`10 <session>`) and perform
/// SecurityAccess (`27 <level>`) using the registered `SecurityRegistry` entry.
pub fn unlock_with_session(
    t: &mut dyn Transport,
    address: u8,
    session: u8,
    level: u8,
) -> Result<Unlock, SecurityError> {
    super::set_session(t, address, session).map_err(|msg| SecurityError {
        nrc: super::nrc_from_error(&msg).map(|(_, n)| n),
        message: format!("Session 0x{session:02X} rejected: {msg}"),
    })?;
    unlock(t, address, level)
}

/// Raw request that surfaces the exact security NRC (invalidKey vs.
/// attempt-limit vs. time-delay) instead of collapsing them all to one error.
fn exchange(t: &mut dyn Transport, address: u8, req: &[u8]) -> Result<Vec<u8>, SecurityError> {
    let resp = t.request(address, req).map_err(|e| SecurityError {
        nrc: None,
        message: e.to_string(),
    })?;
    if resp.first() == Some(&NEG_RESPONSE) && resp.len() >= 3 {
        let nrc = resp[2];
        return Err(SecurityError {
            nrc: Some(nrc),
            message: match nrc {
                0x35 => "Invalid key".to_string(),
                0x36 => "Exceeded number of attempts — module locked out".to_string(),
                0x37 => "Required time delay not expired — wait before retrying".to_string(),
                other => format!("{} (NRC {:02X})", super::nrc_text(other), other),
            },
        });
    }
    Ok(resp)
}

/// Siemens MS45.0 / MS45.1 KWP2000 session and security-level constants and
/// registration helpers. Proprietary OEM key algorithms are intentionally not
/// bundled; register your own `KeyFn` locally via [`register_key_fn`].
pub mod ms45 {
    use super::{registry, KeyFn};

    /// BMW K-Line DME address for Siemens MS45.0 / MS45.1.
    pub const DME_ADDRESS: u8 = 0x12;
    /// KWP2000 default diagnostic session (`10 81`).
    pub const SESSION_DEFAULT: u8 = 0x81;
    /// KWP2000 programming / flash session (`10 85`).
    pub const SESSION_PROGRAMMING: u8 = 0x85;
    /// KWP2000 extended diagnostic session (`10 86`).
    pub const SESSION_EXTENDED: u8 = 0x86;
    /// Diagnostic-level `requestSeed` sub-function (`27 01` / `27 02`).
    pub const LEVEL_DIAGNOSTIC: u8 = 0x01;
    /// Programming-level `requestSeed` sub-function (`27 03` / `27 04`).
    pub const LEVEL_PROGRAMMING: u8 = 0x03;

    /// True if an exact MS45 (`0x12`) `KeyFn` is registered for `level`
    /// (does not count the simulator's fallback default).
    pub fn is_registered(level: u8) -> bool {
        registry().has_exact(DME_ADDRESS, level)
    }

    /// Register a user-supplied MS45 `KeyFn` for DME `0x12` at `level`.
    pub fn register_key_fn(level: u8, f: KeyFn) {
        registry().register_for(DME_ADDRESS, level, f);
    }
}

/// Generic seed→key building blocks. These are parameterized templates, not
/// proprietary OEM algorithms; supply your own constants or `KeyFn`s locally.
pub mod algo {
    use super::KeyFn;

    /// Interpret the first 4 seed bytes as a big-endian u32, XOR with `mask`,
    /// return 4 key bytes. Shorter seeds are right-padded with zeros. This is
    /// the simulator's scheme.
    pub fn xor_u32(mask: u32) -> KeyFn {
        Box::new(move |seed| (seed_u32(seed) ^ mask).to_be_bytes().to_vec())
    }

    /// key = (seed + constant) wrapping, as big-endian u32.
    pub fn add_u32(constant: u32) -> KeyFn {
        Box::new(move |seed| seed_u32(seed).wrapping_add(constant).to_be_bytes().to_vec())
    }

    /// key = seed rotated left by `bits`, as big-endian u32.
    pub fn rotl_u32(bits: u32) -> KeyFn {
        Box::new(move |seed| seed_u32(seed).rotate_left(bits).to_be_bytes().to_vec())
    }

    /// Parameterized 32-bit Galois LFSR template: shifts `seed` for `rounds`
    /// steps using feedback `poly` when the LSB is set, then XORs `xor_mask`.
    pub fn lfsr_u32(poly: u32, xor_mask: u32, rounds: u8) -> KeyFn {
        Box::new(move |seed| {
            let mut state = seed_u32(seed);
            for _ in 0..rounds {
                let lsb = state & 1;
                state >>= 1;
                if lsb != 0 {
                    state ^= poly;
                }
            }
            (state ^ xor_mask).to_be_bytes().to_vec()
        })
    }

    /// Deterministic seed→key lookup table for offline replay and unit testing
    /// against known vectors. Returns an empty key if the seed is unknown.
    pub fn static_vectors(pairs: Vec<(Vec<u8>, Vec<u8>)>) -> KeyFn {
        Box::new(move |seed| {
            pairs
                .iter()
                .find(|(s, _)| s.as_slice() == seed)
                .map(|(_, k)| k.clone())
                .unwrap_or_default()
        })
    }

    /// Echo the seed back as the key (some development ECUs). Preserves length.
    pub fn echo() -> KeyFn {
        Box::new(|seed| seed.to_vec())
    }

    /// Big-endian u32 from up to 4 seed bytes, right-padded with zeros.
    fn seed_u32(seed: &[u8]) -> u32 {
        let mut b = [0u8; 4];
        for (i, &s) in seed.iter().take(4).enumerate() {
            b[i] = s;
        }
        u32::from_be_bytes(b)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::transport::{Result as TResult, TransportError};

    struct MockSecTransport {
        expected: Vec<(u8, Vec<u8>, Vec<u8>)>,
        idx: usize,
    }

    impl MockSecTransport {
        fn new(expected: Vec<(u8, Vec<u8>, Vec<u8>)>) -> Self {
            Self { expected, idx: 0 }
        }
    }

    impl Transport for MockSecTransport {
        fn name(&self) -> &'static str {
            "MockSec"
        }
        fn request(&mut self, target: u8, payload: &[u8]) -> TResult<Vec<u8>> {
            let Some((exp_target, exp_req, resp)) = self.expected.get(self.idx) else {
                return Err(TransportError::Timeout);
            };
            assert_eq!(target, *exp_target, "unexpected ECU target at step {}", self.idx);
            assert_eq!(payload, exp_req.as_slice(), "unexpected payload at step {}", self.idx);
            self.idx += 1;
            Ok(resp.clone())
        }
    }

    #[test]
    fn request_seed_returns_bytes_and_handles_already_unlocked() {
        let mut t = MockSecTransport::new(vec![
            (0x12, vec![0x27, 0x03], vec![0x67, 0x03, 0x11, 0x22, 0x33, 0x44]),
            (0x12, vec![0x27, 0x03], vec![0x67, 0x03, 0x00, 0x00, 0x00, 0x00]),
        ]);
        assert_eq!(
            request_seed(&mut t, 0x12, ms45::LEVEL_PROGRAMMING).unwrap(),
            SeedResponse::Seed(vec![0x11, 0x22, 0x33, 0x44])
        );
        assert_eq!(
            request_seed(&mut t, 0x12, ms45::LEVEL_PROGRAMMING).unwrap(),
            SeedResponse::AlreadyUnlocked
        );
    }

    #[test]
    fn unlock_with_fn_completes_programming_level_03_04_exchange() {
        let key_fn = algo::xor_u32(0xDEAD_BEEF);
        let seed = [0x12, 0x34, 0x56, 0x78];
        let expected_key = key_fn(&seed);

        let mut send_req = vec![0x27, 0x04];
        send_req.extend_from_slice(&expected_key);

        let mut t = MockSecTransport::new(vec![
            (0x12, vec![0x27, 0x03], vec![0x67, 0x03, 0x12, 0x34, 0x56, 0x78]),
            (0x12, send_req, vec![0x67, 0x04]),
        ]);

        let res = unlock_with_fn(&mut t, ms45::DME_ADDRESS, ms45::LEVEL_PROGRAMMING, &*key_fn)
            .expect("unlock succeeds");
        assert_eq!(res, Unlock::Granted);
    }

    #[test]
    fn unlock_surfaces_nrc_35_36_37_errors() {
        let key_fn = algo::echo();

        let mut t35 = MockSecTransport::new(vec![
            (0x12, vec![0x27, 0x03], vec![0x67, 0x03, 0xAA, 0xBB, 0xCC, 0xDD]),
            (0x12, vec![0x27, 0x04, 0xAA, 0xBB, 0xCC, 0xDD], vec![0x7F, 0x27, 0x35]),
        ]);
        let err35 = unlock_with_fn(&mut t35, 0x12, 0x03, &*key_fn).unwrap_err();
        assert_eq!(err35.nrc, Some(0x35));

        let mut t36 = MockSecTransport::new(vec![(0x12, vec![0x27, 0x03], vec![0x7F, 0x27, 0x36])]);
        let err36 = unlock_with_fn(&mut t36, 0x12, 0x03, &*key_fn).unwrap_err();
        assert_eq!(err36.nrc, Some(0x36));

        let mut t37 = MockSecTransport::new(vec![(0x12, vec![0x27, 0x03], vec![0x7F, 0x27, 0x37])]);
        let err37 = unlock_with_fn(&mut t37, 0x12, 0x03, &*key_fn).unwrap_err();
        assert_eq!(err37.nrc, Some(0x37));
    }

    #[test]
    fn unlock_with_session_enters_kwp_session_before_27() {
        let key_fn = algo::add_u32(1);
        let mut t = MockSecTransport::new(vec![
            (0x12, vec![0x10, ms45::SESSION_PROGRAMMING], vec![0x50, ms45::SESSION_PROGRAMMING]),
            (0x12, vec![0x27, 0x03], vec![0x67, 0x03, 0x00, 0x00, 0x00, 0x09]),
            (0x12, vec![0x27, 0x04, 0x00, 0x00, 0x00, 0x0A], vec![0x67, 0x04]),
        ]);
        let res = unlock_with_session_and_fn(
            &mut t,
            ms45::DME_ADDRESS,
            ms45::SESSION_PROGRAMMING,
            ms45::LEVEL_PROGRAMMING,
            &*key_fn,
        )
        .expect("session + unlock succeeds");
        assert_eq!(res, Unlock::Granted);
    }

    #[test]
    fn registry_prefers_exact_ecu_entry_over_level_default() {
        let reg = SecurityRegistry::new();
        reg.register_default(0x03, algo::xor_u32(0x1111_1111));
        assert!(!reg.has_exact(0x12, 0x03));
        assert!(reg.has(0x12, 0x03));

        reg.register_for(0x12, 0x03, algo::xor_u32(0x2222_2222));
        assert!(reg.has_exact(0x12, 0x03));
        assert_eq!(
            reg.generate(0x12, 0x03, &[0, 0, 0, 0]).unwrap(),
            0x2222_2222u32.to_be_bytes().to_vec()
        );
        assert_eq!(
            reg.generate(0x40, 0x03, &[0, 0, 0, 0]).unwrap(),
            0x1111_1111u32.to_be_bytes().to_vec()
        );
    }

    #[test]
    fn algo_lfsr_u32_and_static_vectors_are_deterministic() {
        let lfsr = algo::lfsr_u32(0xEDB8_8320, 0xA5A5_5A5A, 16);
        let k1 = lfsr(&[0x12, 0x34, 0x56, 0x78]);
        let k2 = lfsr(&[0x12, 0x34, 0x56, 0x78]);
        assert_eq!(k1, k2);
        assert_eq!(k1.len(), 4);

        let vecs = algo::static_vectors(vec![(
            vec![0x01, 0x02, 0x03, 0x04],
            vec![0xFE, 0xED, 0xFA, 0xCE],
        )]);
        assert_eq!(vecs(&[0x01, 0x02, 0x03, 0x04]), vec![0xFE, 0xED, 0xFA, 0xCE]);
        assert!(vecs(&[0x99, 0x99, 0x99, 0x99]).is_empty());
    }
}
