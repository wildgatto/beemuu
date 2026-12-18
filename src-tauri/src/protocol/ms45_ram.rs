//! Native Siemens MS45 KWP2000 `0x23` (`readMemoryByAddress`) RAM-logging engine
//! (Milestone 4 — strictly read-only, offline-tested).
//!
//! Standard OBD-II Mode 01 PIDs poll slowly and omit critical M54/MS45 tuning
//! telemetry (VANOS actual vs. target angles, per-cylinder knock retard, DISA
//! state, lambda integrators, injector pulse width). This module provides:
//! - Declarative JSON [`RamLogProfile`] definitions keyed to an OSID's RAM map
//! - A burst coalescer ([`plan_ram_bursts`]) that merges nearby channels into a
//!   handful of contiguous KWP `0x23` reads (up to 240 B/frame)
//! - Big/little-endian signed/unsigned and single-bit flag decoders + CSV export
//!   helpers compatible with BeeEmUu's Log Analyzer & Datazap format.

use crate::transport::Transport;
use serde::{Deserialize, Serialize};
use std::time::{SystemTime, UNIX_EPOCH};

use super::read_memory;
use super::security::ms45;

/// Raw binary encoding of a single MS45 RAM variable.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum RamValueType {
    U8,
    I8,
    U16Be,
    I16Be,
    U16Le,
    I16Le,
    U32Be,
    /// Single-bit boolean flag (`0..=7`) inside one byte (`0.0` or `1.0`).
    BoolBit { bit: u8 },
}

impl RamValueType {
    pub fn byte_len(self) -> usize {
        match self {
            RamValueType::U8 | RamValueType::I8 | RamValueType::BoolBit { .. } => 1,
            RamValueType::U16Be
            | RamValueType::I16Be
            | RamValueType::U16Le
            | RamValueType::I16Le => 2,
            RamValueType::U32Be => 4,
        }
    }

    pub fn decode_raw(self, bytes: &[u8]) -> Result<f64, String> {
        let need = self.byte_len();
        if bytes.len() < need {
            return Err(format!(
                "Short RAM slice: need {need} byte(s), got {}",
                bytes.len()
            ));
        }
        let val = match self {
            RamValueType::U8 => bytes[0] as f64,
            RamValueType::I8 => (bytes[0] as i8) as f64,
            RamValueType::U16Be => u16::from_be_bytes([bytes[0], bytes[1]]) as f64,
            RamValueType::I16Be => i16::from_be_bytes([bytes[0], bytes[1]]) as f64,
            RamValueType::U16Le => u16::from_le_bytes([bytes[0], bytes[1]]) as f64,
            RamValueType::I16Le => i16::from_le_bytes([bytes[0], bytes[1]]) as f64,
            RamValueType::U32Be => {
                u32::from_be_bytes([bytes[0], bytes[1], bytes[2], bytes[3]]) as f64
            }
            RamValueType::BoolBit { bit } => {
                if bit > 7 {
                    return Err(format!("BoolBit index {bit} out of range (0..=7)"));
                }
                if ((bytes[0] >> bit) & 1) != 0 {
                    1.0
                } else {
                    0.0
                }
            }
        };
        Ok(val)
    }
}

/// One MS45 RAM telemetry channel definition.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RamChannelDef {
    pub id: String,
    pub label: String,
    pub unit: String,
    pub address: u32,
    pub value_type: RamValueType,
    pub scale: f64,
    pub offset: f64,
    /// True only once this RAM address has been verified against the target OSID A2L/car.
    #[serde(default)]
    pub verified: bool,
}

/// Portable JSON profile of MS45 RAM channels to poll together.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RamLogProfile {
    pub id: String,
    pub label: String,
    pub osid_family: String,
    pub ecu_address: u8,
    /// Merge consecutive channels when the gap between them is `<= max_gap_bytes`.
    pub max_gap_bytes: u32,
    /// Maximum single KWP `0x23` burst length (clamped to `1..=240`).
    pub max_burst_bytes: usize,
    pub channels: Vec<RamChannelDef>,
}

impl RamLogProfile {
    pub fn to_json(&self) -> Result<String, String> {
        serde_json::to_string_pretty(self)
            .map_err(|e| format!("Failed to serialize RAM log profile: {e}"))
    }

    pub fn from_json(raw: &str) -> Result<Self, String> {
        serde_json::from_str(raw)
            .map_err(|e| format!("Failed to parse RAM log profile JSON: {e}"))
    }
}

/// A coalesced contiguous KWP `0x23` read covering one or more channels.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RamBurst {
    pub start_addr: u32,
    pub len: usize,
    /// Indices into `RamLogProfile::channels`.
    pub channel_indices: Vec<usize>,
}

/// One decoded channel sample from a single RAM poll tick.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RamChannelSample {
    pub id: String,
    pub label: String,
    pub unit: String,
    pub address: u32,
    pub raw: f64,
    pub value: f64,
    pub verified: bool,
}

/// Full decoded snapshot from one [`poll_ram_profile`] tick.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RamSampleFrame {
    pub timestamp_ms: u64,
    pub profile_id: String,
    pub bursts_executed: usize,
    pub channels: Vec<RamChannelSample>,
}

/// Coalesce `profile.channels` into minimal contiguous KWP `0x23` bursts.
pub fn plan_ram_bursts(profile: &RamLogProfile) -> Result<Vec<RamBurst>, String> {
    if profile.channels.is_empty() {
        return Ok(Vec::new());
    }
    let max_burst = profile.max_burst_bytes.clamp(1, 240);

    let mut order: Vec<usize> = (0..profile.channels.len()).collect();
    order.sort_by_key(|&i| profile.channels[i].address);

    let mut bursts: Vec<RamBurst> = Vec::new();
    for idx in order {
        let ch = &profile.channels[idx];
        let ch_len = ch.value_type.byte_len();
        if ch_len > max_burst {
            return Err(format!(
                "Channel '{}' ({} B) exceeds max_burst_bytes ({max_burst})",
                ch.id, ch_len
            ));
        }
        let ch_end = (ch.address as u64)
            .checked_add(ch_len as u64)
            .ok_or_else(|| format!("Address overflow on channel '{}'", ch.id))?;
        if ch.address > 0x00FF_FFFF || ch_end > 0x0100_0000 {
            return Err(format!(
                "Channel '{}' address 0x{:06X}+{} exceeds 24-bit KWP range",
                ch.id, ch.address, ch_len
            ));
        }

        if let Some(last) = bursts.last_mut() {
            let last_end = last.start_addr as u64 + last.len as u64;
            let new_end = last_end.max(ch_end);
            let new_len = (new_end - last.start_addr as u64) as usize;
            let gap = ch.address.saturating_sub(last_end as u32);
            if gap <= profile.max_gap_bytes && new_len <= max_burst {
                last.len = new_len;
                last.channel_indices.push(idx);
                continue;
            }
        }

        bursts.push(RamBurst {
            start_addr: ch.address,
            len: ch_len,
            channel_indices: vec![idx],
        });
    }

    Ok(bursts)
}

/// Built-in offline demo MS45 RAM profile (mapped inside `0x080200..0x080220`
/// so it polls cleanly against [`super::ms45_sim::Ms45SimTransport`]).
///
/// All channels ship `verified: false` until mapped to your car's exact OSID A2L.
pub fn ms45_demo_ram_profile() -> RamLogProfile {
    RamLogProfile {
        id: "ms45_demo_ram_10ch".to_string(),
        label: "MS45.0 Native RAM Demo (10 Channels — Offline/Simulator)".to_string(),
        osid_family: "DEMO_MS450_RAM".to_string(),
        ecu_address: ms45::DME_ADDRESS,
        max_gap_bytes: 16,
        max_burst_bytes: 128,
        channels: vec![
            RamChannelDef {
                id: "rpm".into(),
                label: "Engine Speed".into(),
                unit: "RPM".into(),
                address: 0x08_0200,
                value_type: RamValueType::U16Be,
                scale: 0.25,
                offset: 0.0,
                verified: false,
            },
            RamChannelDef {
                id: "vanos_intake_actual".into(),
                label: "VANOS Intake Actual".into(),
                unit: "deg".into(),
                address: 0x08_0202,
                value_type: RamValueType::I16Be,
                scale: 0.1,
                offset: 0.0,
                verified: false,
            },
            RamChannelDef {
                id: "vanos_exhaust_actual".into(),
                label: "VANOS Exhaust Actual".into(),
                unit: "deg".into(),
                address: 0x08_0204,
                value_type: RamValueType::I16Be,
                scale: 0.1,
                offset: 0.0,
                verified: false,
            },
            RamChannelDef {
                id: "knock_retard_cyl1".into(),
                label: "Knock Retard Cyl 1".into(),
                unit: "deg".into(),
                address: 0x08_0206,
                value_type: RamValueType::U8,
                scale: -0.375,
                offset: 0.0,
                verified: false,
            },
            RamChannelDef {
                id: "knock_retard_cyl2".into(),
                label: "Knock Retard Cyl 2".into(),
                unit: "deg".into(),
                address: 0x08_0207,
                value_type: RamValueType::U8,
                scale: -0.375,
                offset: 0.0,
                verified: false,
            },
            RamChannelDef {
                id: "knock_retard_max".into(),
                label: "Knock Retard Max (All Cyl)".into(),
                unit: "deg".into(),
                address: 0x08_0208,
                value_type: RamValueType::U8,
                scale: -0.375,
                offset: 0.0,
                verified: false,
            },
            RamChannelDef {
                id: "disa_valve_open".into(),
                label: "DISA Intake Flap Open".into(),
                unit: "bool".into(),
                address: 0x08_0209,
                value_type: RamValueType::BoolBit { bit: 0 },
                scale: 1.0,
                offset: 0.0,
                verified: false,
            },
            RamChannelDef {
                id: "lambda_integrator_b1".into(),
                label: "Lambda Integrator Bank 1".into(),
                unit: "%".into(),
                address: 0x08_020A,
                value_type: RamValueType::I8,
                scale: 0.5,
                offset: 0.0,
                verified: false,
            },
            RamChannelDef {
                id: "lambda_integrator_b2".into(),
                label: "Lambda Integrator Bank 2".into(),
                unit: "%".into(),
                address: 0x08_020B,
                value_type: RamValueType::I8,
                scale: 0.5,
                offset: 0.0,
                verified: false,
            },
            RamChannelDef {
                id: "injector_pw_ms".into(),
                label: "Injector Pulse Width".into(),
                unit: "ms".into(),
                address: 0x08_020C,
                value_type: RamValueType::U16Be,
                scale: 0.004,
                offset: 0.0,
                verified: false,
            },
        ],
    }
}

/// Strictly read-only: execute one coalesced KWP `0x23` poll of `profile`.
pub fn poll_ram_profile(
    t: &mut dyn Transport,
    profile: &RamLogProfile,
) -> Result<RamSampleFrame, String> {
    let bursts = plan_ram_bursts(profile)?;
    let mut decoded: Vec<Option<RamChannelSample>> = vec![None; profile.channels.len()];

    for burst in &bursts {
        let data = read_memory(t, profile.ecu_address, burst.start_addr, burst.len as u8)?;
        if data.len() < burst.len {
            return Err(format!(
                "Short RAM burst at 0x{:06X}: expected {} B, got {} B",
                burst.start_addr,
                burst.len,
                data.len()
            ));
        }
        for &idx in &burst.channel_indices {
            let ch = &profile.channels[idx];
            let rel = (ch.address - burst.start_addr) as usize;
            let raw = ch.value_type.decode_raw(&data[rel..])?;
            let value = raw * ch.scale + ch.offset;
            decoded[idx] = Some(RamChannelSample {
                id: ch.id.clone(),
                label: ch.label.clone(),
                unit: ch.unit.clone(),
                address: ch.address,
                raw,
                value,
                verified: ch.verified,
            });
        }
    }

    let channels = decoded
        .into_iter()
        .enumerate()
        .map(|(i, opt)| opt.ok_or_else(|| format!("Channel index {i} missing after poll")))
        .collect::<Result<Vec<_>, _>>()?;

    let timestamp_ms = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0);

    Ok(RamSampleFrame {
        timestamp_ms,
        profile_id: profile.id.clone(),
        bursts_executed: bursts.len(),
        channels,
    })
}

/// Format a Datazap/CSV header row for `profile`.
pub fn csv_header(profile: &RamLogProfile) -> String {
    let mut cols = Vec::with_capacity(profile.channels.len() + 1);
    cols.push("timestamp_ms".to_string());
    for ch in &profile.channels {
        cols.push(format!("{} ({})", ch.label, ch.unit));
    }
    cols.join(",")
}

/// Format a single [`RamSampleFrame`] as a CSV data row.
pub fn csv_row(frame: &RamSampleFrame) -> String {
    let mut cols = Vec::with_capacity(frame.channels.len() + 1);
    cols.push(frame.timestamp_ms.to_string());
    for ch in &frame.channels {
        cols.push(format!("{:.4}", ch.value));
    }
    cols.join(",")
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::protocol::ms45_sim::Ms45SimTransport;

    #[test]
    fn coalesces_nearby_channels_and_splits_distant_ranges() {
        let mut prof = ms45_demo_ram_profile();
        // Demo profile has 10 channels in 0x080200..0x08020E -> 1 single 14-byte burst
        let bursts = plan_ram_bursts(&prof).unwrap();
        assert_eq!(bursts.len(), 1);
        assert_eq!(bursts[0].start_addr, 0x08_0200);
        assert_eq!(bursts[0].len, 14);
        assert_eq!(bursts[0].channel_indices.len(), 10);

        // Add a distant channel 256 bytes away -> forces a 2nd burst
        prof.channels.push(RamChannelDef {
            id: "throttle_blade".into(),
            label: "Throttle Blade".into(),
            unit: "%".into(),
            address: 0x08_0310,
            value_type: RamValueType::U8,
            scale: 100.0 / 255.0,
            offset: 0.0,
            verified: false,
        });
        let bursts2 = plan_ram_bursts(&prof).unwrap();
        assert_eq!(bursts2.len(), 2);
        assert_eq!(bursts2[1].start_addr, 0x08_0310);
        assert_eq!(bursts2[1].len, 1);
    }

    #[test]
    fn decodes_all_ram_value_types_accurately() {
        assert_eq!(RamValueType::U8.decode_raw(&[0xFF]).unwrap(), 255.0);
        assert_eq!(RamValueType::I8.decode_raw(&[0xFE]).unwrap(), -2.0);
        assert_eq!(RamValueType::U16Be.decode_raw(&[0x12, 0x34]).unwrap(), 4660.0);
        assert_eq!(RamValueType::I16Be.decode_raw(&[0xFF, 0xF6]).unwrap(), -10.0);
        assert_eq!(RamValueType::U16Le.decode_raw(&[0x34, 0x12]).unwrap(), 4660.0);
        assert_eq!(RamValueType::I16Le.decode_raw(&[0xF6, 0xFF]).unwrap(), -10.0);
        assert_eq!(
            RamValueType::U32Be.decode_raw(&[0x00, 0x01, 0x00, 0x00]).unwrap(),
            65536.0
        );
        assert_eq!(
            RamValueType::BoolBit { bit: 3 }.decode_raw(&[0x08]).unwrap(),
            1.0
        );
        assert_eq!(
            RamValueType::BoolBit { bit: 2 }.decode_raw(&[0x08]).unwrap(),
            0.0
        );
    }

    #[test]
    fn polls_demo_profile_against_ms45_sim_in_single_burst_and_formats_csv() {
        let mut sim = Ms45SimTransport::z4_25i_ms450();
        let prof = ms45_demo_ram_profile();

        // In Ms45SimTransport, 0x080200..0x080400 is seeded with byte ramp 0, 1, 2, 3...
        // So at 0x080200: [0x00, 0x01] -> U16Be = 1 * 0.25 = 0.25 RPM
        // At 0x080209 (DISA bit 0): 0x09 (odd) -> bit 0 = 1.0 (open)
        let frame = poll_ram_profile(&mut sim, &prof).unwrap();
        assert_eq!(frame.bursts_executed, 1);
        assert_eq!(frame.channels.len(), 10);
        assert!((frame.channels[0].value - 0.25).abs() < 1e-6);
        assert_eq!(frame.channels[6].id, "disa_valve_open");
        assert_eq!(frame.channels[6].value, 1.0);

        let hdr = csv_header(&prof);
        assert!(hdr.starts_with("timestamp_ms,Engine Speed (RPM),"));
        let row = csv_row(&frame);
        assert_eq!(row.split(',').count(), 11);

        // JSON round-trip preserves profile
        let json = prof.to_json().unwrap();
        let reloaded = RamLogProfile::from_json(&json).unwrap();
        assert_eq!(reloaded, prof);
    }
}
