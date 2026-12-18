//! 2003–2008 BMW Z4 (E85 Roadster / E86 Coupe) chassis module directory and
//! unverified service-function scaffolding (Milestone 7).
//!
//! Keeps BeeEmUu's core `SERVICE_FUNCTIONS` table untouched while providing
//! E85-specific K-Line / K-Bus module metadata (GM5, EWS3, CVM IV, EPS, DSC,
//! EGS, MS45 DME) and `[UNVERIFIED]` service-function descriptors ready for
//! live-car / bench routine-ID validation.
//!
//! Every entry in [`E85_SERVICE_FUNCTIONS`] ships with `verified: false` so the
//! UI enforces unverified-write warnings until each `0x31` routine ID is
//! verified against a real E85 chassis.

use serde::Serialize;

use super::service_functions::{ModuleRoutine, ServiceFunction};

/// Diagnostic bus topology for an E85 Z4 control module.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum E85Bus {
    /// Direct powertrain K-Line (OBD-II Pin 7/8 bridged for KKL mode).
    KLinePowertrain,
    /// Body K-Bus routed via KOMBI / GM5 gateway.
    KBusBody,
}

/// One BMW E85 Z4 control module entry.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
pub struct E85ModuleDef {
    pub address: u8,
    pub name: &'static str,
    pub description: &'static str,
    pub bus: E85Bus,
    pub notes: &'static str,
}

/// E85 BMW Z4 (M54 / Siemens MS45.0) module directory.
///
/// Addresses follow standard BMW E46/E85 K-Line and K-Bus assignments
/// (e.g., GM5 `0x00`, DME `0x12`, EGS `0x18`, DSC `0x29`, EPS `0x30`,
/// EWS3 `0x44`, IHKA `0x5B`, KOMBI `0x80`, CVM IV `0x9C`, MRS/SIM `0xA4`).
pub const E85_MODULES: &[E85ModuleDef] = &[
    E85ModuleDef {
        address: 0x12,
        name: "DME",
        description: "Siemens MS45.0 Engine Control (M54B25 / M54B30)",
        bus: E85Bus::KLinePowertrain,
        notes: "Primary tuning target; narrowband O2 (MS45.0) on US/EU E85.",
    },
    E85ModuleDef {
        address: 0x18,
        name: "EGS",
        description: "Automatic Transmission Control (ZF 5HP19 / Steptronic)",
        bus: E85Bus::KLinePowertrain,
        notes: "Present on 2.5i / 3.0i automatic models; CAN-coupled to MS45.",
    },
    E85ModuleDef {
        address: 0x29,
        name: "DSC",
        description: "Dynamic Stability Control / ABS & Steering Angle",
        bus: E85Bus::KLinePowertrain,
        notes: "Hosts wheel speeds, yaw rate, and LWS steering-angle calibration.",
    },
    E85ModuleDef {
        address: 0x30,
        name: "EPS",
        description: "Electric Power Steering (E85 Z4 column EPS)",
        bus: E85Bus::KLinePowertrain,
        notes: "Z4-specific electric steering rack; torque sensor & end-stop calibration.",
    },
    E85ModuleDef {
        address: 0x00,
        name: "GM5",
        description: "General Module 5 / ZKE Body Control (K-Bus Master)",
        bus: E85Bus::KBusBody,
        notes: "Central locking, power windows, comfort open/close, wipers.",
    },
    E85ModuleDef {
        address: 0x44,
        name: "EWS",
        description: "EWS3 Electronic Immobiliser (Drive-Away Protection)",
        bus: E85Bus::KBusBody,
        notes: "Rolling-code ISN pairing with MS45 DME (replaces CAS on E85).",
    },
    E85ModuleDef {
        address: 0x46,
        name: "CID",
        description: "Central Information Display (folding nav screen, if equipped)",
        bus: E85Bus::KBusBody,
        notes: "Optional pop-up navigation display.",
    },
    E85ModuleDef {
        address: 0x5B,
        name: "IHKA",
        description: "Heating & Automatic Air Conditioning Control",
        bus: E85Bus::KBusBody,
        notes: "E46/E85 K-Bus IHKA address (0x5B vs. 0x78 on E90 D-CAN).",
    },
    E85ModuleDef {
        address: 0x60,
        name: "PDC",
        description: "Park Distance Control (rear ultrasonic sensors, if equipped)",
        bus: E85Bus::KBusBody,
        notes: "Optional rear parking distance module.",
    },
    E85ModuleDef {
        address: 0x68,
        name: "RAD",
        description: "Radio / Business CD Head Unit",
        bus: E85Bus::KBusBody,
        notes: "K-Bus audio head unit.",
    },
    E85ModuleDef {
        address: 0x80,
        name: "KOMBI",
        description: "Instrument Cluster / K-Bus Gateway (IKE)",
        bus: E85Bus::KBusBody,
        notes: "E46/E85 cluster address; bridges K-Bus diagnostics.",
    },
    E85ModuleDef {
        address: 0x9C,
        name: "CVM",
        description: "Convertible Soft Top Control Module (CVM IV)",
        bus: E85Bus::KBusBody,
        notes: "E85 Roadster hydraulic roof pump, latch, and hall sensors.",
    },
    E85ModuleDef {
        address: 0xA4,
        name: "MRS",
        description: "Multiple Restraint / SIM Safety & Airbag System",
        bus: E85Bus::KBusBody,
        notes: "Crash sensors, seat occupancy mat, and airbag fault memory.",
    },
];

// Placeholder routine IDs for E85 chassis service functions.
// All entries ship `verified: false` until confirmed on a live E85 Z4.
const E85_RT_DME_VANOS: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x12,
    routine: 0x0201,
    module_label: "DME",
}];
const E85_RT_DME_THROTTLE: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x12,
    routine: 0x0202,
    module_label: "DME",
}];
const E85_RT_EWS_DME_SYNC: &[ModuleRoutine] = &[
    ModuleRoutine {
        target: 0x12,
        routine: 0x0210,
        module_label: "DME",
    },
    ModuleRoutine {
        target: 0x44,
        routine: 0x0210,
        module_label: "EWS",
    },
];
const E85_RT_EGS_ADAPT: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x18,
    routine: 0x0301,
    module_label: "EGS",
}];
const E85_RT_EPS_CAL: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x30,
    routine: 0x0401,
    module_label: "EPS",
}];
const E85_RT_DSC_SAS: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x29,
    routine: 0x0501,
    module_label: "DSC",
}];
const E85_RT_CVM_INIT: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x9C,
    routine: 0x0601,
    module_label: "CVM",
}];
const E85_RT_GM5_WINDOWS: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x00,
    routine: 0x0701,
    module_label: "GM5",
}];

/// E85 Z4 service-function scaffolding (all `[UNVERIFIED]` until live-tested).
pub const E85_SERVICE_FUNCTIONS: &[ServiceFunction] = &[
    ServiceFunction {
        id: "e85_dme_vanos_adapt",
        label: "E85 DME: Reset VANOS & Mixture Adaptations",
        description: "Clears learned VANOS cam-timing and lambda fuel-trim adaptations in MS45 after tuning or intake/O2 repairs.",
        routines: E85_RT_DME_VANOS,
        risk: "low",
        verified: false,
    },
    ServiceFunction {
        id: "e85_dme_throttle_adapt",
        label: "E85 DME: Reset Electronic Throttle & Idle Adaptations",
        description: "Clears MS45 EDK throttle-body end-stops and idle-control values. Key ON, engine OFF.",
        routines: E85_RT_DME_THROTTLE,
        risk: "low",
        verified: false,
    },
    ServiceFunction {
        id: "e85_ews_dme_sync",
        label: "E85 EWS3 ↔ DME Rolling-Code Alignment",
        description: "Re-synchronizes rolling-code counters between EWS3 (0x44) and MS45 DME (0x12) after battery drain or DME swap (requires matching ISN).",
        routines: E85_RT_EWS_DME_SYNC,
        risk: "high",
        verified: false,
    },
    ServiceFunction {
        id: "e85_egs_adapt_reset",
        label: "E85 EGS: Reset Automatic Transmission Adaptations",
        description: "Resets learned shift-pressure and clutch-fill adaptations in the 5-speed Steptronic EGS.",
        routines: E85_RT_EGS_ADAPT,
        risk: "low",
        verified: false,
    },
    ServiceFunction {
        id: "e85_eps_steering_cal",
        label: "E85 EPS: Electric Power Steering Sensor Calibration",
        description: "Calibrates EPS torque sensor zero-point and rack end-stops with front wheels centered on level ground.",
        routines: E85_RT_EPS_CAL,
        risk: "high",
        verified: false,
    },
    ServiceFunction {
        id: "e85_dsc_sas_cal",
        label: "E85 DSC: Steering-Angle Sensor (LWS) Calibration",
        description: "Zeros the DSC steering-angle sensor after alignment, suspension work, or battery disconnect.",
        routines: E85_RT_DSC_SAS,
        risk: "high",
        verified: false,
    },
    ServiceFunction {
        id: "e85_cvm_top_init",
        label: "E85 CVM: Convertible Soft-Top Initialization",
        description: "Re-initializes CVM IV soft-top hall sensors and latch limits. Keep area around roof mechanism clear.",
        routines: E85_RT_CVM_INIT,
        risk: "high",
        verified: false,
    },
    ServiceFunction {
        id: "e85_gm5_window_init",
        label: "E85 GM5: Power Window Anti-Trap Initialization",
        description: "Resets GM5 window drop/anti-trap normalization for frameless Z4 door glass.",
        routines: E85_RT_GM5_WINDOWS,
        risk: "low",
        verified: false,
    },
];

/// Look up an E85 module definition by 8-bit diagnostic address.
pub fn e85_module_by_address(address: u8) -> Option<&'static E85ModuleDef> {
    E85_MODULES.iter().find(|m| m.address == address)
}

/// Look up an E85 service function by its stable ID.
pub fn e85_service_function_by_id(id: &str) -> Option<&'static ServiceFunction> {
    E85_SERVICE_FUNCTIONS.iter().find(|s| s.id == id)
}

/// Return `true` if `vin` starts with a known 2003–2008 BMW Z4 (E85) WMI+VDS prefix.
pub fn is_e85_vin(vin: &str) -> bool {
    let upper = vin.trim().to_ascii_uppercase();
    const PREFIXES: &[&str] = &[
        "4USBT3", "4USBT5", "WBABT3", "WBABT5", "4USBU3", "4USBU5", "WBABU3", "WBABU5",
    ];
    PREFIXES.iter().any(|p| upper.starts_with(p))
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    #[test]
    fn all_e85_service_functions_ship_unverified() {
        assert_eq!(E85_SERVICE_FUNCTIONS.len(), 8);
        for sf in E85_SERVICE_FUNCTIONS {
            assert!(
                !sf.verified,
                "E85 service '{}' must stay verified=false until live-tested",
                sf.id
            );
            assert!(!sf.routines.is_empty());
        }
    }

    #[test]
    fn e85_modules_have_unique_addresses_and_cover_core_z4_ecus() {
        let mut seen = HashSet::new();
        for m in E85_MODULES {
            assert!(seen.insert(m.address), "duplicate E85 address 0x{:02X}", m.address);
            assert!(!m.name.is_empty());
            assert!(!m.description.is_empty());
        }
        assert_eq!(e85_module_by_address(0x12).unwrap().name, "DME");
        assert_eq!(e85_module_by_address(0x18).unwrap().name, "EGS");
        assert_eq!(e85_module_by_address(0x30).unwrap().name, "EPS");
        assert_eq!(e85_module_by_address(0x00).unwrap().name, "GM5");
        assert_eq!(e85_module_by_address(0x44).unwrap().name, "EWS");
        assert_eq!(e85_module_by_address(0x9C).unwrap().name, "CVM");
    }

    #[test]
    fn ews_dme_sync_targets_both_dme_and_ews() {
        let sync = e85_service_function_by_id("e85_ews_dme_sync").unwrap();
        assert_eq!(sync.risk, "high");
        assert_eq!(sync.routines.len(), 2);
        assert_eq!(sync.routines[0].target, 0x12);
        assert_eq!(sync.routines[1].target, 0x44);
    }

    #[test]
    fn e85_vin_detection_matches_z4_prefixes_only() {
        assert!(is_e85_vin("4USBT33525L000001")); // 2005 Z4 2.5i US
        assert!(is_e85_vin("wbabt51030l123456")); // E85 3.0i EU
        assert!(!is_e85_vin("WBAVA31050NL12345")); // E90 simulator VIN
        assert!(!is_e85_vin(""));
    }
}
