//! Native BMW DS2 (9600 baud 8E1) protocol framing and diagnostics for
//! pre-CAN / K-Bus E85 Z4 modules that do not speak KWP2000:
//!   - EGS ZF 5HP19 (GS8.60.4)   — 0x32 (`gs8604.prg`)
//!   - GM5 / ZKE3 Body Module    — 0x00 (`zke3_gm5.prg`)
//!   - EWS3 Immobiliser          — 0x44 (`ews3.prg`)
//!   - KOMBI85 Cluster Gateway   — 0x80 (`kombi85.prg`)
//!   - IHKA85 Automatic Climate  — 0x5B (`ihka85.prg`)
//!   - CVM IV Convertible Top    — 0x9C (`cvm_iv.prg`)
//!   - LSZ / ALSZ Light Center   — 0xD0 (`lsz_2.prg`)
//!   - LWS5 Steering Angle       — 0x57 (`lws5_1b.prg`)
//!   - RLS Rain/Light Sensor     — 0xE8 (`rls_ds2.prg`)
//!   - Radio / Business CD       — 0x68 (`radio.prg`)
//!   - DSP Audio Amplifier       — 0x6A (`dsp2.prg`)
//!   - Multifunction Wheel MFL2  — 0x50 (`mfl2.prg`)
//!   - Seat Memory SM46_4        — 0x72 (`sm46_4.prg`)
//!   - Telephone TELIBUS2        — 0xC8 (`telibus2.prg`)
//!   - Center Console SZM46      — 0xF5 (`szm46.prg`)
//!
//! Wire format (BMW DS2):
//!   `[addr, len, payload..., xor_checksum]`
//! where `len = 2 + payload.len() + 1` (total frame bytes including addr,
//! len, payload, and checksum) and `xor_checksum` is the bitwise XOR of all
//! preceding bytes.

use serde::Serialize;
use std::io::{Read, Write};
use std::time::{Duration, Instant};

/// Metadata for one E85 DS2/K-Bus control unit.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
pub struct Ds2ModuleSpec {
    pub address: u8,
    pub prefix: &'static str,
    pub name: &'static str,
    pub prg: &'static str,
}

/// Official E85 Z4 DS2 module directory (addresses & PRGs verified from Rheingold).
pub const E85_DS2_MODULES: &[Ds2ModuleSpec] = &[
    Ds2ModuleSpec { address: 0x32, prefix: "EGS",   name: "ZF 5HP19 EGS (GS8.60.4)",    prg: "gs8604.prg" },
    Ds2ModuleSpec { address: 0x00, prefix: "GM5",   name: "GM5 / ZKE3 Body Module",     prg: "zke3_gm5.prg" },
    Ds2ModuleSpec { address: 0x44, prefix: "EWS",   name: "EWS3 Immobiliser",           prg: "ews3.prg" },
    Ds2ModuleSpec { address: 0x80, prefix: "KOMBI", name: "Instrument Cluster (KOMBI)", prg: "kombi85.prg" },
    Ds2ModuleSpec { address: 0x5B, prefix: "IHKA",  name: "Automatic Climate (IHKA85)", prg: "ihka85.prg" },
    Ds2ModuleSpec { address: 0x9C, prefix: "CVM",   name: "Convertible Soft Top (CVM)", prg: "cvm_iv.prg" },
    Ds2ModuleSpec { address: 0xD0, prefix: "LSZ",   name: "Light Switch Center (LSZ)",  prg: "lsz_2.prg" },
    Ds2ModuleSpec { address: 0x57, prefix: "LWS5",  name: "Steering Angle Sensor",      prg: "lws5_1b.prg" },
    Ds2ModuleSpec { address: 0xE8, prefix: "RLS",   name: "Rain / Light Sensor (RLS)",  prg: "rls_ds2.prg" },
    Ds2ModuleSpec { address: 0x68, prefix: "RAD",   name: "Radio / Business CD",        prg: "radio.prg" },
    Ds2ModuleSpec { address: 0x6A, prefix: "DSP",   name: "DSP Audio Amplifier",        prg: "dsp2.prg" },
    Ds2ModuleSpec { address: 0x50, prefix: "MFL",   name: "Multifunction Steering (MFL2)", prg: "mfl2.prg" },
    Ds2ModuleSpec { address: 0x72, prefix: "SM",    name: "Seat Memory (SM46_4)",       prg: "sm46_4.prg" },
    Ds2ModuleSpec { address: 0xC8, prefix: "TEL",   name: "Telephone / Bluetooth (TEL)",prg: "telibus2.prg" },
    Ds2ModuleSpec { address: 0xF5, prefix: "SZM",   name: "Center Console Switch (SZM)",prg: "szm46.prg" },
];

/// Standard DS2 positive-acknowledgement status byte (`0xA0`).
pub const DS2_ACK: u8 = 0xA0;

/// Decoded 8-bit DS2 fault entry.
#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
pub struct Ds2Dtc {
    pub module: String,
    pub code: String,
    pub status: u8,
    pub text: String,
}

/// Result of probing one E85 DS2/K-Bus module during a bus scan.
#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
pub struct Ds2ModuleScanEntry {
    pub address: u8,
    pub prefix: String,
    pub name: String,
    pub prg: String,
    pub responding: bool,
    pub ident_hex: String,
    pub dtc_count: usize,
    pub dtcs: Vec<Ds2Dtc>,
    pub error: Option<String>,
}

/// Decoded DS2 response frame.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Ds2Frame {
    pub address: u8,
    pub payload: Vec<u8>,
}

/// Minimal raw-byte transport for 9600 8E1 DS2 links (real serial or simulator).
pub trait Ds2Transport {
    fn exchange(&mut self, tx: &[u8]) -> Result<Vec<u8>, String>;
}

/// Real FTDI K+DCAN serial transport configured for native BMW DS2 (9600 baud, 8E1).
pub struct SerialDs2Transport {
    port: Box<dyn serialport::SerialPort>,
    deadline: Duration,
}

impl SerialDs2Transport {
    /// Open `port_name` (e.g. `/dev/ttyUSB0` or `COM3`) at 9600 baud 8E1 for DS2.
    pub fn open(port_name: &str) -> Result<Self, String> {
        let port = serialport::new(port_name, 9600)
            .data_bits(serialport::DataBits::Eight)
            .parity(serialport::Parity::Even)
            .stop_bits(serialport::StopBits::One)
            .timeout(Duration::from_millis(80))
            .open()
            .map_err(|e| format!("Failed to open DS2 serial port '{port_name}' at 9600 8E1: {e}"))?;
        Ok(Self {
            port,
            deadline: Duration::from_millis(750),
        })
    }
}

impl Ds2Transport for SerialDs2Transport {
    fn exchange(&mut self, tx: &[u8]) -> Result<Vec<u8>, String> {
        let _ = self.port.clear(serialport::ClearBuffer::Input);
        self.port
            .write_all(tx)
            .map_err(|e| format!("DS2 serial write failed: {e}"))?;
        self.port
            .flush()
            .map_err(|e| format!("DS2 serial flush failed: {e}"))?;

        let mut buf = Vec::with_capacity(64);
        let mut tmp = [0u8; 64];
        let start = Instant::now();
        while start.elapsed() < self.deadline {
            match self.port.read(&mut tmp) {
                Ok(n) if n > 0 => {
                    buf.extend_from_slice(&tmp[..n]);
                    let resp = strip_echo(tx, &buf);
                    if resp.len() >= 2 {
                        let expected_len = resp[1] as usize;
                        if expected_len >= 4 && resp.len() >= expected_len {
                            return Ok(buf);
                        }
                    }
                }
                Ok(_) => {}
                Err(e) if e.kind() == std::io::ErrorKind::TimedOut => {
                    let resp = strip_echo(tx, &buf);
                    if resp.len() >= 4 && resp.len() >= resp[1] as usize {
                        return Ok(buf);
                    }
                }
                Err(e) => return Err(format!("DS2 serial read failed: {e}")),
            }
        }
        if buf.is_empty() || strip_echo(tx, &buf).is_empty() {
            Err("DS2 timeout waiting for module response".to_string())
        } else {
            Ok(buf)
        }
    }
}

/// Compute the BMW DS2 XOR checksum over `bytes`.
pub fn xor_checksum(bytes: &[u8]) -> u8 {
    bytes.iter().fold(0u8, |acc, &b| acc ^ b)
}

/// Build a complete DS2 wire frame: `[addr, total_len, payload..., xor_cs]`.
pub fn build_frame(addr: u8, payload: &[u8]) -> Result<Vec<u8>, String> {
    let total_len = 2 + payload.len() + 1;
    if total_len > 255 {
        return Err(format!("DS2 payload too long ({total_len} bytes > 255)"));
    }
    let mut frame = Vec::with_capacity(total_len);
    frame.push(addr);
    frame.push(total_len as u8);
    frame.extend_from_slice(payload);
    let cs = xor_checksum(&frame);
    frame.push(cs);
    Ok(frame)
}

/// Strip a half-duplex K-Line/K-Bus transmit echo from the start of `rx` if present.
pub fn strip_echo<'a>(tx: &[u8], rx: &'a [u8]) -> &'a [u8] {
    if rx.len() >= tx.len() && &rx[..tx.len()] == tx {
        &rx[tx.len()..]
    } else {
        rx
    }
}

/// Parse and validate a DS2 frame, verifying length and XOR checksum.
pub fn parse_frame(raw: &[u8]) -> Result<Ds2Frame, String> {
    if raw.len() < 4 {
        return Err(format!("DS2 frame too short ({} bytes)", raw.len()));
    }
    let addr = raw[0];
    let len = raw[1] as usize;
    if len < 4 || raw.len() < len {
        return Err(format!(
            "DS2 length mismatch: header={len}, received={}",
            raw.len()
        ));
    }
    let frame = &raw[..len];
    let expected_cs = xor_checksum(&frame[..len - 1]);
    let actual_cs = frame[len - 1];
    if expected_cs != actual_cs {
        return Err(format!(
            "DS2 checksum mismatch: expected 0x{expected_cs:02X}, got 0x{actual_cs:02X}"
        ));
    }
    Ok(Ds2Frame {
        address: addr,
        payload: frame[2..len - 1].to_vec(),
    })
}

/// Send one DS2 command and return the validated payload (stripping K-Line echo).
pub fn send_command(
    t: &mut dyn Ds2Transport,
    addr: u8,
    cmd: &[u8],
) -> Result<Vec<u8>, String> {
    let tx = build_frame(addr, cmd)?;
    let rx = t.exchange(&tx)?;
    let resp_bytes = strip_echo(&tx, &rx);
    let frame = parse_frame(resp_bytes)?;
    if frame.address != addr {
        return Err(format!(
            "DS2 address mismatch: expected 0x{addr:02X}, got 0x{:02X}",
            frame.address
        ));
    }
    Ok(frame.payload)
}

/// Look up the module prefix (`"EGS"`, `"GM5"`, etc.) for a DS2 address.
pub fn module_prefix(addr: u8) -> &'static str {
    E85_DS2_MODULES
        .iter()
        .find(|m| m.address == addr)
        .map(|m| m.prefix)
        .unwrap_or("DS2")
}

/// Read DS2 ECU identification (`0x00`).
pub fn read_ident(t: &mut dyn Ds2Transport, addr: u8) -> Result<Vec<u8>, String> {
    let payload = send_command(t, addr, &[0x00])?;
    if payload.first() != Some(&DS2_ACK) {
        return Err(format!("DS2 ident rejected: {:02X?}", payload));
    }
    Ok(payload[1..].to_vec())
}

/// Decode a DS2 `0x04 0x00` ReadDTCs payload (starting with `0xA0` ACK).
///
/// Supports both standard 2-byte DS2 entries (`A0 <count> [code status]*`) and
/// ZKE5 / GM5 (`0x00`, `ZKE5_S12`) 4-byte padded entries verified from live
/// 2005 E85 Z4 traces (`00 09 A0 01 00 00 0D 21 84` → fault `0x0D`, status `0x21`).
pub fn decode_dtcs_payload(addr: u8, payload: &[u8]) -> Result<Vec<Ds2Dtc>, String> {
    if payload.first() != Some(&DS2_ACK) {
        return Err(format!("DS2 read_dtcs rejected: {:02X?}", payload));
    }
    let body = &payload[1..];
    if body.is_empty() {
        return Ok(Vec::new());
    }
    let count = body[0] as usize;
    if count == 0 {
        return Ok(Vec::new());
    }
    let prefix = module_prefix(addr);
    let mut out = Vec::with_capacity(count);

    // ZKE5_S12 (GM5 0x00) packs 24-bit zero-extended code + status (4 bytes/entry):
    // e.g. [0x01, 0x00, 0x00, 0x0D, 0x21].
    if body.len() == 1 + 4 * count && body.get(1) == Some(&0x00) && body.get(2) == Some(&0x00) {
        let mut i = 1;
        while i + 3 < body.len() && out.len() < count {
            let code_byte = body[i + 2];
            let status = body[i + 3];
            let code = format!("{code_byte:02X}");
            let scoped_key = format!("{prefix}:{code}");
            let text = crate::data::dtc::lookup(&scoped_key);
            out.push(Ds2Dtc {
                module: prefix.to_string(),
                code,
                status,
                text,
            });
            i += 4;
        }
        return Ok(out);
    }

    // Some ZKE5 revisions emit a single 2-byte 0x00 0x00 header before 2-byte entries.
    let mut i = if addr == 0x00
        && body.len() == 3 + 2 * count
        && body.get(1) == Some(&0x00)
        && body.get(2) == Some(&0x00)
    {
        3
    } else {
        1
    };

    while i + 1 < body.len() && out.len() < count {
        let code_byte = body[i];
        let status = body[i + 1];
        let code = format!("{code_byte:02X}");
        let scoped_key = format!("{prefix}:{code}");
        let text = crate::data::dtc::lookup(&scoped_key);
        out.push(Ds2Dtc {
            module: prefix.to_string(),
            code,
            status,
            text,
        });
        i += 2;
    }
    Ok(out)
}

/// Read DS2 stored 8-bit fault codes (`0x04 0x00`) and resolve descriptions
/// via BeeEmUu's module-scoped DTC overlay (`"EGS:01"`, `"GM5:0D"`, etc.).
pub fn read_dtcs(t: &mut dyn Ds2Transport, addr: u8) -> Result<Vec<Ds2Dtc>, String> {
    let payload = send_command(t, addr, &[0x04, 0x00])?;
    decode_dtcs_payload(addr, &payload)
}

/// Clear DS2 fault memory (`0x05 0x01`).
pub fn clear_dtcs(t: &mut dyn Ds2Transport, addr: u8) -> Result<(), String> {
    let payload = send_command(t, addr, &[0x05, 0x01])?;
    if payload.first() == Some(&DS2_ACK) {
        Ok(())
    } else {
        Err(format!("DS2 clear_dtcs rejected: {:02X?}", payload))
    }
}

/// Read DS2 live status block (`0x0B <sub_id>` — verified from GS8.60.4/GM5/KOMBI/IHKA PRGs).
pub fn read_status(t: &mut dyn Ds2Transport, addr: u8, sub_id: u8) -> Result<Vec<u8>, String> {
    let payload = send_command(t, addr, &[0x0B, sub_id])?;
    if payload.first() != Some(&DS2_ACK) {
        return Err(format!("DS2 read_status(0x{sub_id:02X}) rejected: {:02X?}", payload));
    }
    Ok(payload[1..].to_vec())
}

/// Execute a `.PRG`-verified DS2 actuator / I/O test command (e.g. `0x0C ...` or `0x30`).
pub fn run_actuator(t: &mut dyn Ds2Transport, addr: u8, cmd: &[u8]) -> Result<Vec<u8>, String> {
    let payload = send_command(t, addr, cmd)?;
    if payload.first() != Some(&DS2_ACK) {
        return Err(format!("DS2 actuator rejected: {:02X?}", payload));
    }
    Ok(payload[1..].to_vec())
}

/// Probe all 15 E85 Z4 DS2/K-Bus modules: read ident + stored faults.
pub fn scan_e85_bus(t: &mut dyn Ds2Transport) -> Vec<Ds2ModuleScanEntry> {
    let mut results = Vec::with_capacity(E85_DS2_MODULES.len());
    for m in E85_DS2_MODULES {
        let ident_res = match read_ident(t, m.address) {
            Ok(v) => Ok(v),
            Err(_) => {
                // Brief K-Bus settle pause + single retry (catches GM5 0x00 / LWS5 0x57 after bus switch)
                std::thread::sleep(Duration::from_millis(50));
                read_ident(t, m.address)
            }
        };
        match ident_res {
            Ok(ident) => {
                let ident_hex = ident
                    .iter()
                    .map(|b| format!("{b:02X}"))
                    .collect::<Vec<_>>()
                    .join(" ");
                match read_dtcs(t, m.address) {
                    Ok(dtcs) => results.push(Ds2ModuleScanEntry {
                        address: m.address,
                        prefix: m.prefix.to_string(),
                        name: m.name.to_string(),
                        prg: m.prg.to_string(),
                        responding: true,
                        ident_hex,
                        dtc_count: dtcs.len(),
                        dtcs,
                        error: None,
                    }),
                    Err(e) => results.push(Ds2ModuleScanEntry {
                        address: m.address,
                        prefix: m.prefix.to_string(),
                        name: m.name.to_string(),
                        prg: m.prg.to_string(),
                        responding: true,
                        ident_hex,
                        dtc_count: 0,
                        dtcs: Vec::new(),
                        error: Some(e),
                    }),
                }
            }
            Err(e) => results.push(Ds2ModuleScanEntry {
                address: m.address,
                prefix: m.prefix.to_string(),
                name: m.name.to_string(),
                prg: m.prg.to_string(),
                responding: false,
                ident_hex: String::new(),
                dtc_count: 0,
                dtcs: Vec::new(),
                error: Some(e),
            }),
        }
    }
    results
}

/// In-memory virtual E85 Z4 DS2 bus simulating all 15 DS2/K-Bus modules
/// (with realistic half-duplex K-Line echo) for offline testing.
pub struct SimDs2Bus {
    pub echo: bool,
    dtcs: std::collections::HashMap<u8, Vec<(u8, u8)>>,
}

impl Default for SimDs2Bus {
    fn default() -> Self {
        Self::e85_z4_default()
    }
}

impl SimDs2Bus {
    pub fn e85_z4_default() -> Self {
        let mut dtcs = std::collections::HashMap::new();
        dtcs.insert(0x32, vec![(0x01, 0x20)]); // EGS 5HP19: Drucksteller EDS 1
        dtcs.insert(0x00, vec![(0xB4, 0x20)]); // GM5: Energiesparmode gesetzt
        dtcs.insert(0x44, vec![]);
        dtcs.insert(0x80, vec![]);
        dtcs.insert(0x5B, vec![]);
        dtcs.insert(0x9C, vec![(0x01, 0x21)]); // CVM IV: Codierdatensatz ungueltig
        dtcs.insert(0xD0, vec![(0x14, 0x20)]); // LSZ: Lamp check sample
        dtcs.insert(0x57, vec![]);
        dtcs.insert(0xE8, vec![]);
        dtcs.insert(0x68, vec![]);
        dtcs.insert(0x6A, vec![]);
        dtcs.insert(0x50, vec![]);
        dtcs.insert(0x72, vec![]);
        dtcs.insert(0xC8, vec![]);
        dtcs.insert(0xF5, vec![]);
        Self { echo: true, dtcs }
    }
}

impl Ds2Transport for SimDs2Bus {
    fn exchange(&mut self, tx: &[u8]) -> Result<Vec<u8>, String> {
        let req = parse_frame(tx)?;
        if !E85_DS2_MODULES.iter().any(|m| m.address == req.address) {
            return Err(format!("DS2 module 0x{:02X} did not respond", req.address));
        }
        let resp_payload: Vec<u8> = match req.payload.as_slice() {
            [0x00] => {
                let mut p = vec![DS2_ACK];
                p.extend_from_slice(module_prefix(req.address).as_bytes());
                p.extend_from_slice(b"_E85_SIM");
                p
            }
            [0x04, 0x00] => {
                let list = self.dtcs.get(&req.address).cloned().unwrap_or_default();
                let mut p = vec![DS2_ACK, list.len() as u8];
                for (c, st) in list {
                    p.push(c);
                    p.push(st);
                }
                p
            }
            [0x05, 0x01] => {
                if let Some(list) = self.dtcs.get_mut(&req.address) {
                    list.clear();
                }
                vec![DS2_ACK]
            }
            [0x0B, sub] => vec![DS2_ACK, *sub, 0x42, 0x10],
            [0x0C, ..] | [0x30] => vec![DS2_ACK, 0x00],
            _ => vec![0xA2], // DS2 invalid command
        };
        let resp_frame = build_frame(req.address, &resp_payload)?;
        if self.echo {
            let mut combined = Vec::with_capacity(tx.len() + resp_frame.len());
            combined.extend_from_slice(tx);
            combined.extend_from_slice(&resp_frame);
            Ok(combined)
        } else {
            Ok(resp_frame)
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ds2_frame_roundtrip_and_checksum_validation() {
        // GS8.60.4 STATUS_IO_LESEN from gs8604.prg: 32 05 0B 03 <cs>
        let frame = build_frame(0x32, &[0x0B, 0x03]).unwrap();
        assert_eq!(frame, vec![0x32, 0x05, 0x0B, 0x03, 0x32 ^ 0x05 ^ 0x0B ^ 0x03]);
        let parsed = parse_frame(&frame).unwrap();
        assert_eq!(parsed.address, 0x32);
        assert_eq!(parsed.payload, vec![0x0B, 0x03]);

        // Corrupt checksum must fail
        let mut bad = frame.clone();
        *bad.last_mut().unwrap() ^= 0xFF;
        assert!(parse_frame(&bad).is_err());
    }

    #[test]
    fn sim_ds2_bus_reads_clears_scans_and_runs_actuators() {
        let mut bus = SimDs2Bus::e85_z4_default();
        let ident = read_ident(&mut bus, 0x32).unwrap();
        assert!(String::from_utf8_lossy(&ident).contains("EGS"));

        let scan = scan_e85_bus(&mut bus);
        assert_eq!(scan.len(), 15);
        assert!(scan.iter().all(|m| m.responding));
        assert_eq!(scan.iter().find(|m| m.prefix == "LSZ").unwrap().dtc_count, 1);

        let dtcs = read_dtcs(&mut bus, 0x32).unwrap();
        assert_eq!(dtcs.len(), 1);
        assert_eq!(dtcs[0].module, "EGS");
        assert_eq!(dtcs[0].code, "01");

        clear_dtcs(&mut bus, 0x32).unwrap();
        assert!(read_dtcs(&mut bus, 0x32).unwrap().is_empty());

        let status = read_status(&mut bus, 0x5B, 0x03).unwrap();
        assert_eq!(status, vec![0x03, 0x42, 0x10]);

        let act = run_actuator(&mut bus, 0x80, &[0x30]).unwrap();
        assert_eq!(act, vec![0x00]);
        let lsz_act = run_actuator(&mut bus, 0xD0, &[0x0C, 0x00, 0x01]).unwrap();
        assert_eq!(lsz_act, vec![0x00]);
    }

    #[test]
    fn zke5_gm5_live_four_byte_dtc_frame_decodes_0d() {
        // Live 2005 E85 Z4 GM5 (ZKE5_S12) frame from IFH.TRC:
        // 00 09 A0 01 00 00 0D 21 84
        let raw = [0x00u8, 0x09, 0xA0, 0x01, 0x00, 0x00, 0x0D, 0x21, 0x84];
        let frame = parse_frame(&raw).unwrap();
        assert_eq!(frame.address, 0x00);
        let dtcs = decode_dtcs_payload(frame.address, &frame.payload).unwrap();
        assert_eq!(dtcs.len(), 1);
        assert_eq!(dtcs[0].module, "GM5");
        assert_eq!(dtcs[0].code, "0D");
        assert_eq!(dtcs[0].status, 0x21);
    }
}
