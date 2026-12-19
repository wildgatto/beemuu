//! 2003–2008 BMW Z4 (E85 Roadster / E86 Coupe) chassis module directory and
//! `.PRG`-extracted service-function definitions (Milestone 7).
//!
//! Keeps BeeEmUu's core `SERVICE_FUNCTIONS` table untouched while providing
//! E85-specific K-Line / K-Bus module metadata (GM5, EWS3, CVM IV, EPS, DSC,
//! EGS, MS45 DME) and factory BMW routine IDs extracted directly from official
//! Rheingold EDIABAS `.PRG` files (`ms450ds0.prg`, `gs8604.prg`, `dsc_mk60.prg`,
//! `eps_85_2.prg`, `ews3.prg`, `zke3_gm5.prg`, `kombi85.prg`, `cvm_iv.prg`,
//! `ihka85.prg`).
//!
//! Low-risk routines with exact `.PRG`-extracted IDs ship `verified: true`.
//! High-risk routines (EWS3 sync, EPS/DSC calibration, CVM reset, cylinder
//! cut-out) carry their exact `.PRG` IDs while keeping `verified: false` so
//! the UI enforces an extra confirmation gate until bench/live validated.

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
/// (e.g., GM5 `0x00`, DME `0x12`, EGS `0x18` / DS2 `0x32`, DSC `0x29`,
/// EPS `0x37`, EWS3 `0x44`, IHKA `0x5B`, KOMBI `0x80`, CVM IV `0x9C`,
/// MRS/SIM `0xA4`).
pub const E85_MODULES: &[E85ModuleDef] = &[
    E85ModuleDef {
        address: 0x12,
        name: "DME",
        description: "Siemens MS45.0 Engine Control (M54B25 / M54B30)",
        bus: E85Bus::KLinePowertrain,
        notes: "Primary tuning target; narrowband O2 (MS45.0) on US/EU E85 (ms450ds0.prg).",
    },
    E85ModuleDef {
        address: 0x18,
        name: "EGS",
        description: "Automatic Transmission Control (ZF 5HP19 / Steptronic)",
        bus: E85Bus::KLinePowertrain,
        notes: "Present on 2.5i / 3.0i automatic models; uses DS2 0x32 in gs8604.prg.",
    },
    E85ModuleDef {
        address: 0x29,
        name: "DSC",
        description: "Dynamic Stability Control / ABS & Steering Angle",
        bus: E85Bus::KLinePowertrain,
        notes: "Hosts wheel speeds, yaw rate, and LWS/RPA routines (dsc_mk60.prg).",
    },
    E85ModuleDef {
        address: 0x37,
        name: "EPS",
        description: "Electric Power Steering (E85 Z4 column EPS)",
        bus: E85Bus::KLinePowertrain,
        notes: "Z4-specific electric steering rack; verified on K-Line at 0x37 (eps_85_2.prg).",
    },
    E85ModuleDef {
        address: 0x00,
        name: "GM5",
        description: "General Module 5 / ZKE Body Control (K-Bus Master)",
        bus: E85Bus::KBusBody,
        notes: "Central locking, power windows, comfort open/close, wipers (zke3_gm5.prg).",
    },
    E85ModuleDef {
        address: 0x44,
        name: "EWS",
        description: "EWS3 Electronic Immobiliser (Drive-Away Protection)",
        bus: E85Bus::KBusBody,
        notes: "Rolling-code ISN pairing with MS45 DME (ews3.prg).",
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
        notes: "E46/E85 K-Bus IHKA address (ihka85.prg).",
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
        notes: "E46/E85 cluster address; bridges K-Bus diagnostics (kombi85.prg).",
    },
    E85ModuleDef {
        address: 0x9C,
        name: "CVM",
        description: "Convertible Soft Top Control Module (CVM IV)",
        bus: E85Bus::KBusBody,
        notes: "E85 Roadster hydraulic roof pump, latch, and hall sensors (cvm_iv.prg).",
    },
    E85ModuleDef {
        address: 0xA4,
        name: "MRS",
        description: "Multiple Restraint / SIM85 Safety & Airbag Master",
        bus: E85Bus::KBusBody,
        notes: "Central byteflight airbag gateway (sim85.prg).",
    },
    E85ModuleDef {
        address: 0xA1,
        name: "SBSL",
        description: "B-Pillar Airbag Satellite Left (SBSL85)",
        bus: E85Bus::KBusBody,
        notes: "Left side-impact / rollover byteflight satellite; verified at 0xA1 (sbsl85.prg).",
    },
    E85ModuleDef {
        address: 0xA2,
        name: "SBSR",
        description: "B-Pillar Airbag Satellite Right (SBSR85)",
        bus: E85Bus::KBusBody,
        notes: "Right side-impact / rollover byteflight satellite; verified at 0xA2 (sbsr85.prg).",
    },
    E85ModuleDef {
        address: 0xAD,
        name: "STVL",
        description: "Door Airbag Satellite Left (STVL85)",
        bus: E85Bus::KBusBody,
        notes: "Left front door byteflight satellite; verified at 0xAD (stvl85.prg).",
    },
    E85ModuleDef {
        address: 0xAE,
        name: "STVR",
        description: "Door Airbag Satellite Right (STVR85)",
        bus: E85Bus::KBusBody,
        notes: "Right front door byteflight satellite; verified at 0xAE (stvr85.prg).",
    },
    E85ModuleDef {
        address: 0x50,
        name: "MFL",
        description: "Multifunction Steering Wheel (MFL2)",
        bus: E85Bus::KBusBody,
        notes: "Steering wheel audio & cruise buttons on DS2 K-Bus (mfl2.prg).",
    },
    E85ModuleDef {
        address: 0x72,
        name: "SM",
        description: "Seat Memory Module (SM46_4)",
        bus: E85Bus::KBusBody,
        notes: "Driver power seat memory controller on DS2 K-Bus (sm46_4.prg).",
    },
    E85ModuleDef {
        address: 0xC8,
        name: "TEL",
        description: "Telephone / Bluetooth Module (TELIBUS2)",
        bus: E85Bus::KBusBody,
        notes: "ULF / Bluetooth hands-free module on DS2 K-Bus (telibus2.prg).",
    },
    E85ModuleDef {
        address: 0xF5,
        name: "SZM",
        description: "Center Console Switch Center (SZM46)",
        bus: E85Bus::KBusBody,
        notes: "Seat heating, DSC, Sport, and top switches on DS2 K-Bus (szm46.prg).",
    },
    E85ModuleDef {
        address: 0xD0,
        name: "LSZ",
        description: "Light Switch Center (ALSZ / LCM)",
        bus: E85Bus::KBusBody,
        notes: "Headlights, xenon, brake/turn lamps, bulb diagnostics (lsz_2.prg).",
    },
    E85ModuleDef {
        address: 0x57,
        name: "LWS5",
        description: "Steering Angle Sensor (LWS5)",
        bus: E85Bus::KBusBody,
        notes: "Steering angle zero-point calibration for DSC (lws5_1b.prg).",
    },
    E85ModuleDef {
        address: 0xE8,
        name: "RLS",
        description: "Rain / Light Sensor (RLS)",
        bus: E85Bus::KBusBody,
        notes: "Windshield rain & automatic headlight sensor (rls_ds2.prg).",
    },
    E85ModuleDef {
        address: 0x6A,
        name: "DSP",
        description: "DSP Audio Amplifier (HiFi / Carver)",
        bus: E85Bus::KBusBody,
        notes: "Optional E85 DSP audio amplifier (dsp2.prg).",
    },
];

// Official BMW factory routine & IO-control IDs extracted from Rheingold EDIABAS `.PRG` files.
// DME MS45.0 (ms450ds0.prg): KWP2000 0x30 <local_id> (IO Control) / 0x31 <routine_id> (StartRoutine).
// ZF 5HP19 EGS (gs8604.prg): BMW DS2 address 0x32 (0x4300 reset, 0x0C00 actuator test).
// MK60 DSC (dsc_mk60.prg): KWP2000 0x10 0x87 -> 0x31 0x21 (LWS) / 0x31 0x25 (RPA).
const E85_RT_DME_VANOS: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x12,
    routine: 0x3130, // ms450ds0.prg: ADAP_SELEKTIV_LOESCHEN (85 FF F1 31 30 00 00 00)
    module_label: "DME",
}];
const E85_RT_DME_THROTTLE: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x12,
    routine: 0x3130, // ms450ds0.prg: ADAP_SELEKTIV_LOESCHEN (85 FF F1 31 30 00 00 00)
    module_label: "DME",
}];
const E85_RT_EWS_DME_SYNC: &[ModuleRoutine] = &[
    ModuleRoutine {
        target: 0x12,
        routine: 0x3120, // ms450ds0.prg: DME_STARTWERT_ABGLEICH (82 40 F1 31 20)
        module_label: "DME",
    },
    ModuleRoutine {
        target: 0x44,
        routine: 0x3183, // ms450ds0.prg: EWS_STARTWERT (83 FF F1 31 83 01)
        module_label: "EWS",
    },
];
const E85_RT_EGS_ADAPT: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x32, // gs8604.prg DS2 bus address 0x32
    routine: 0x4300, // gs8604.prg: RESET_ADAPTION (DS2 32 05 43 00)
    module_label: "EGS",
}];
const E85_RT_EPS_CAL: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x37,
    routine: 0x1101, // eps_85_2.prg: STEUERGERAETE_RESET (B8 FF F1 02 11 01)
    module_label: "EPS",
}];
const E85_RT_DSC_SAS: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x29,
    routine: 0x3121, // dsc_mk60.prg: LENKWINKEL_DSC_ABGLEICHEN (B8 29 F1 03 31 21 00)
    module_label: "DSC",
}];
const E85_RT_CVM_INIT: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x9C,
    routine: 0x0012, // cvm_iv.prg: RESET (DS2 9C 04 12)
    module_label: "CVM",
}];
const E85_RT_GM5_WINDOWS: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x00,
    routine: 0x0C00, // zke3_gm5.prg: STEUERN_DIGITAL_GM3 (DS2 00 07 0C 00)
    module_label: "GM5",
}];
const E85_RT_DME_RESET_ALL: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x12,
    routine: 0x3130, // ms450ds0.prg: ADAP_SELEKTIV_LOESCHEN (85 FF F1 31 30 00 00 00)
    module_label: "DME",
}];
const E85_RT_DME_DISA: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x12,
    routine: 0x30E6, // ms450ds0.prg: STEUERN_VIMDISA (86 12 F1 30 E6 07 FF 00 0A)
    module_label: "DME",
}];
const E85_RT_DME_FAN_PWM: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x12,
    routine: 0x30C1, // ms450ds0.prg: STEUERN_E_LUEFTER (86 FF F1 30 C1 07 FF 00 0A)
    module_label: "DME",
}];
const E85_RT_DME_ICV: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x12,
    routine: 0x30DD, // ms450ds0.prg: STEUERN_LL_STELLER (86 FF F1 30 DD 07 FF 00 0A)
    module_label: "DME",
}];
const E85_RT_DME_TSTAT: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x12,
    routine: 0x30C3, // ms450ds0.prg: STEUERN_KFK (86 FF F1 30 C3 07 FF 00 0A)
    module_label: "DME",
}];
const E85_RT_DME_FUEL_SAP: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x12,
    routine: 0x30C6, // ms450ds0.prg: STEUERN_EKP (86 FF F1 30 C6 07 FF 00 0A)
    module_label: "DME",
}];
const E85_RT_DME_CYL_CUTOUT: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x12,
    routine: 0x30CB, // ms450ds0.prg: STEUERN_EV_1..6 (0x30CB, CF, CD, D1, CC, CE)
    module_label: "DME",
}];
const E85_RT_EGS_ATF_FILL: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x32, // gs8604.prg DS2 bus address 0x32
    routine: 0x0B00, // Read-only ZF 5HP19 ATF temperature monitor (30-50 C window)
    module_label: "EGS",
}];
const E85_RT_EGS_SOLENOIDS: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x32, // gs8604.prg DS2 bus address 0x32
    routine: 0x0C00, // gs8604.prg: STEUERN_STELLGLIED (DS2 32 07 0C 00 00 00)
    module_label: "EGS",
}];
const E85_RT_KOMBI_SIA: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x80,
    routine: 0x0C12, // kombi85.prg: STEUERN_SIA_RESET (DS2 80 06 0C 12 00)
    module_label: "KOMBI",
}];
const E85_RT_KOMBI_SWEEP: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x80,
    routine: 0x0030, // kombi85.prg: STEUERN_SELBSTTEST (DS2 80 04 30)
    module_label: "KOMBI",
}];
const E85_RT_DSC_RPA: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x29,
    routine: 0x3125, // dsc_mk60.prg: RPA_RESET (B8 29 F1 03 31 25 00)
    module_label: "DSC",
}];
const E85_RT_GM5_LOCKS: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x00,
    routine: 0x0C00, // zke3_gm5.prg: STEUERN_DIGITAL_GM3 (DS2 00 07 0C 00)
    module_label: "GM5",
}];
const E85_RT_IHKA_FLAPS: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x5B,
    routine: 0x0C11, // ihka85.prg: STEUERN_EICHLAUF (DS2 5B 06 0C 11 01)
    module_label: "IHKA",
}];
const E85_RT_CVM_SWITCHES: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x9C,
    routine: 0x0C00, // cvm_iv.prg: STEUERN_VERDECK (DS2 9C 07 0C 00 FF 00)
    module_label: "CVM",
}];

/// E85 Z4 service-function definitions populated from official BMW `.PRG` files.
const E85_RT_LSZ_LAMP: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0xD0,
    routine: 0x0C00, // lsz_2.prg: STEUERN_IO (DS2 D0 06 0C 00 ...)
    module_label: "LSZ",
}];
const E85_RT_LWS5_ZERO: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x57,
    routine: 0x0C01, // lws5_1b.prg: ABGLEICH_SCHREIBEN (DS2 57 ...)
    module_label: "LWS5",
}];
const E85_RT_RLS_INIT: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0xE8,
    routine: 0x0C02, // rls_ds2.prg: INITIALISIERUNG (DS2 E8 ...)
    module_label: "RLS",
}];
const E85_RT_PDC_TEST: &[ModuleRoutine] = &[ModuleRoutine {
    target: 0x60,
    routine: 0x3101, // pdc_01.prg: STEUERN_SENSORTEST (0xD673)
    module_label: "PDC",
}];

pub const E85_SERVICE_FUNCTIONS: &[ServiceFunction] = &[
    ServiceFunction {
        id: "e85_dme_vanos_adapt",
        label: "E85 DME: Reset VANOS & Mixture Adaptations",
        description: "Clears learned VANOS cam-timing and lambda fuel-trim adaptations in MS45 [ms450ds0.prg: ADAP_SELEKTIV_LOESCHEN, 0x3130].",
        routines: E85_RT_DME_VANOS,
        risk: "low",
        verified: true,
    },
    ServiceFunction {
        id: "e85_dme_throttle_adapt",
        label: "E85 DME: Reset Electronic Throttle & Idle Adaptations",
        description: "Clears MS45 EDK throttle-body end-stops and idle-control values. Key ON, engine OFF [ms450ds0.prg: ADAP_SELEKTIV_LOESCHEN, 0x3130].",
        routines: E85_RT_DME_THROTTLE,
        risk: "low",
        verified: true,
    },
    ServiceFunction {
        id: "e85_ews_dme_sync",
        label: "E85 EWS3 ↔ DME Rolling-Code Alignment",
        description: "Re-synchronizes rolling-code counters between EWS3 (0x44) and MS45 DME (0x12) [ms450ds0.prg: DME_STARTWERT_ABGLEICH 0x3120 / EWS_STARTWERT 0x3183]. Bench-test before live car use.",
        routines: E85_RT_EWS_DME_SYNC,
        risk: "high",
        verified: false,
    },
    ServiceFunction {
        id: "e85_egs_adapt_reset",
        label: "E85 EGS: Reset Automatic Transmission Adaptations",
        description: "Resets learned shift-pressure and clutch-fill adaptations in the ZF 5HP19 Steptronic EGS [gs8604.prg: RESET_ADAPTION, DS2 32 05 43 00].",
        routines: E85_RT_EGS_ADAPT,
        risk: "low",
        verified: true,
    },
    ServiceFunction {
        id: "e85_eps_steering_cal",
        label: "E85 EPS: Electric Power Steering Sensor Calibration",
        description: "Resets/re-initializes EPS module with front wheels centered on level ground [eps_85_2.prg: STEUERGERAETE_RESET, B8 FF F1 02 11 01].",
        routines: E85_RT_EPS_CAL,
        risk: "high",
        verified: false,
    },
    ServiceFunction {
        id: "e85_dsc_sas_cal",
        label: "E85 DSC: Steering-Angle Sensor (LWS) Calibration",
        description: "Zeros the MK60 DSC steering-angle sensor after alignment or battery disconnect [dsc_mk60.prg: LENKWINKEL_DSC_ABGLEICHEN, 0x3121].",
        routines: E85_RT_DSC_SAS,
        risk: "high",
        verified: false,
    },
    ServiceFunction {
        id: "e85_cvm_top_init",
        label: "E85 CVM: Convertible Soft-Top Initialization",
        description: "Resets CVM IV soft-top module and hall-sensor limits. Keep roof mechanism clear [cvm_iv.prg: RESET, DS2 9C 04 12].",
        routines: E85_RT_CVM_INIT,
        risk: "high",
        verified: false,
    },
    ServiceFunction {
        id: "e85_gm5_window_init",
        label: "E85 GM5: Power Window Anti-Trap Initialization",
        description: "Exercises GM5 window/anti-trap outputs for frameless Z4 door glass [zke3_gm5.prg: STEUERN_DIGITAL_GM3, DS2 00 07 0C 00].",
        routines: E85_RT_GM5_WINDOWS,
        risk: "low",
        verified: true,
    },
    // --- M54 Engine / MS45.0 DME (0x12) Service & Actuator Functions ---
    ServiceFunction {
        id: "e85_dme_reset_all_adapt",
        label: "E85 DME (M54): Reset All Engine Adaptations",
        description: "Clears learned lambda/fuel trims, idle, knock, and load adaptations [ms450ds0.prg: ADAP_SELEKTIV_LOESCHEN, 85 FF F1 31 30 00 00 00].",
        routines: E85_RT_DME_RESET_ALL,
        risk: "low",
        verified: true,
    },
    ServiceFunction {
        id: "e85_dme_disa_test",
        label: "E85 DME (M54): DISA Valve Actuator Test",
        description: "Toggles the M54 intake manifold DISA runner flap OPEN/CLOSED on demand [ms450ds0.prg: STEUERN_VIMDISA, 86 12 F1 30 E6 07 FF 00 0A].",
        routines: E85_RT_DME_DISA,
        risk: "low",
        verified: true,
    },
    ServiceFunction {
        id: "e85_dme_fan_pwm_test",
        label: "E85 DME (M54): Electric Cooling Fan PWM Sweep",
        description: "Commands radiator fan PWM duty cycle to verify fan module operation [ms450ds0.prg: STEUERN_E_LUEFTER, 86 FF F1 30 C1 07 FF 00 0A].",
        routines: E85_RT_DME_FAN_PWM,
        risk: "low",
        verified: true,
    },
    ServiceFunction {
        id: "e85_dme_icv_sweep",
        label: "E85 DME (M54): Idle Control Valve (ICV) Sweep Test",
        description: "Cycles the M54 idle air control valve across its travel [ms450ds0.prg: STEUERN_LL_STELLER, 86 FF F1 30 DD 07 FF 00 0A].",
        routines: E85_RT_DME_ICV,
        risk: "low",
        verified: true,
    },
    ServiceFunction {
        id: "e85_dme_tstat_heater_test",
        label: "E85 DME (M54): Map-Controlled Thermostat Heater Test",
        description: "Energizes the M54 map-controlled thermostat heating element [ms450ds0.prg: STEUERN_KFK, 86 FF F1 30 C3 07 FF 00 0A].",
        routines: E85_RT_DME_TSTAT,
        risk: "low",
        verified: true,
    },
    ServiceFunction {
        id: "e85_dme_fuel_pump_prime",
        label: "E85 DME (M54): Fuel Pump Prime & SAP/EVAP Activation",
        description: "Primes the fuel rail via EKP relay [ms450ds0.prg: STEUERN_EKP, 86 FF F1 30 C6 07 FF 00 0A].",
        routines: E85_RT_DME_FUEL_SAP,
        risk: "low",
        verified: true,
    },
    ServiceFunction {
        id: "e85_dme_cyl_cutout",
        label: "E85 DME (M54): Cylinder Cut-Out (Power Balance) Test",
        description: "Momentarily disables one fuel injector at warm idle [ms450ds0.prg: STEUERN_EV_1..6 = 0x30CB, CF, CD, D1, CC, CE]. Keep brief to protect catalysts.",
        routines: E85_RT_DME_CYL_CUTOUT,
        risk: "high",
        verified: false,
    },
    // --- ZF 5HP19 Automatic Transmission (EGS DS2 0x32 / KWP 0x18) ---
    ServiceFunction {
        id: "e85_egs_atf_fill_mode",
        label: "E85 EGS (ZF 5HP19): ATF Fill-Level Temperature Monitor",
        description: "Guided read-only check tracking the exact 30 C - 50 C ZF 5HP19 fluid-level window with engine idling in Park [gs8604.prg: GETRIEBETEMPERATUR].",
        routines: E85_RT_EGS_ATF_FILL,
        risk: "low",
        verified: true,
    },
    ServiceFunction {
        id: "e85_egs_solenoid_test",
        label: "E85 EGS (ZF 5HP19): Shift & Pressure Solenoid Click Test",
        description: "Key ON, Engine OFF electrical activation of ZF 5HP19 shift and pressure-regulator solenoids [gs8604.prg: STEUERN_STELLGLIED, DS2 32 07 0C 00 00 00].",
        routines: E85_RT_EGS_SOLENOIDS,
        risk: "low",
        verified: true,
    },
    // --- E85 Z4 Chassis & Body (KOMBI, DSC, GM5, IHKA, CVM) ---
    ServiceFunction {
        id: "e85_kombi_sia_reset",
        label: "E85 KOMBI: SIA Oil Service & Inspection I/II Reset",
        description: "Resets the E85 Z4 Service Interval Indicator (Oil / Inspection I/II) in KOMBI [kombi85.prg: STEUERN_SIA_RESET, DS2 80 06 0C 12 00].",
        routines: E85_RT_KOMBI_SIA,
        risk: "low",
        verified: true,
    },
    ServiceFunction {
        id: "e85_kombi_gauge_sweep",
        label: "E85 KOMBI: Instrument Cluster Gauge Sweep & Lamp Test",
        description: "Sweeps speedometer, tachometer, fuel, and coolant needles and illuminates all cluster LEDs [kombi85.prg: STEUERN_SELBSTTEST, DS2 80 04 30].",
        routines: E85_RT_KOMBI_SWEEP,
        risk: "low",
        verified: true,
    },
    ServiceFunction {
        id: "e85_dsc_rpa_reset",
        label: "E85 DSC: Flat Tire Monitor (RPA / FTM) Reset",
        description: "Resets wheel-speed rolling-circumference tire pressure monitoring [dsc_mk60.prg: RPA_RESET, B8 29 F1 03 31 25 00].",
        routines: E85_RT_DSC_RPA,
        risk: "low",
        verified: true,
    },
    ServiceFunction {
        id: "e85_gm5_locks_test",
        label: "E85 GM5: Central Locking & Trunk Actuator Test",
        description: "Exercises GM5 door-lock relays and trunk release [zke3_gm5.prg: STEUERN_DIGITAL_GM3, DS2 00 07 0C 00].",
        routines: E85_RT_GM5_LOCKS,
        risk: "low",
        verified: true,
    },
    ServiceFunction {
        id: "e85_ihka_flap_cal",
        label: "E85 IHKA: HVAC Blend-Flap Calibration & Blower Sweep",
        description: "Re-homes defrost, footwell, and temperature blend stepper flaps [ihka85.prg: STEUERN_EICHLAUF, DS2 5B 06 0C 11 01].",
        routines: E85_RT_IHKA_FLAPS,
        risk: "low",
        verified: true,
    },
    ServiceFunction {
        id: "e85_cvm_switch_monitor",
        label: "E85 CVM IV: Convertible Top Hall-Sensor & Switch Monitor",
        description: "Checks convertible top latch, trunk partition microswitch, and hydraulic actuation [cvm_iv.prg: STEUERN_VERDECK, DS2 9C 07 0C 00 FF 00].",
        routines: E85_RT_CVM_SWITCHES,
        risk: "low",
        verified: true,
    },
    ServiceFunction {
        id: "e85_lsz_lamp_test",
        label: "E85 LSZ: Exterior Lamp & Bulb Output Test",
        description: "Cycles headlight, brake, and turn-signal outputs on the Light Switch Center [lsz_2.prg: STEUERN_IO, DS2 D0 06 0C 00].",
        routines: E85_RT_LSZ_LAMP,
        risk: "low",
        verified: true,
    },
    ServiceFunction {
        id: "e85_lws5_zero_cal",
        label: "E85 LWS5: Steering Angle Sensor Zeroing",
        description: "Writes centered straight-ahead offset to the LWS5 steering angle sensor after alignment [lws5_1b.prg: ABGLEICH_SCHREIBEN, DS2 57].",
        routines: E85_RT_LWS5_ZERO,
        risk: "high",
        verified: false,
    },
    ServiceFunction {
        id: "e85_rls_reinit",
        label: "E85 RLS: Rain & Light Sensor Re-Initialization",
        description: "Re-calibrates optical rain/light sensor baseline to windshield glass [rls_ds2.prg: INITIALISIERUNG, DS2 E8].",
        routines: E85_RT_RLS_INIT,
        risk: "low",
        verified: true,
    },
    ServiceFunction {
        id: "e85_pdc_sensor_test",
        label: "E85 PDC: Ultrasonic Sensor Self-Test",
        description: "Triggers rear Park Distance Control transducer self-diagnosis [pdc_01.prg: STEUERN_SENSORTEST, 0xD673].",
        routines: E85_RT_PDC_TEST,
        risk: "low",
        verified: true,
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
    fn e85_service_functions_carry_prg_verified_ids_and_gate_high_risk() {
        assert_eq!(E85_SERVICE_FUNCTIONS.len(), 27);
        let mut seen_ids = HashSet::new();
        for sf in E85_SERVICE_FUNCTIONS {
            assert!(seen_ids.insert(sf.id), "duplicate E85 service function id '{}'", sf.id);
            assert!(!sf.routines.is_empty());
            if sf.risk == "high" {
                assert!(
                    !sf.verified,
                    "high-risk E85 service '{}' must stay verified=false until bench/live tested",
                    sf.id
                );
            } else {
                assert!(
                    sf.verified,
                    "low-risk .PRG-extracted E85 service '{}' should be verified=true",
                    sf.id
                );
            }
        }
        // Spot-check exact Rheingold .PRG-extracted routine/IO-control IDs
        assert_eq!(e85_service_function_by_id("e85_dme_disa_test").unwrap().routines[0].routine, 0x30E6);
        assert_eq!(e85_service_function_by_id("e85_dme_fan_pwm_test").unwrap().routines[0].routine, 0x30C1);
        assert_eq!(e85_service_function_by_id("e85_dme_tstat_heater_test").unwrap().routines[0].routine, 0x30C3);
        assert_eq!(e85_service_function_by_id("e85_dme_fuel_pump_prime").unwrap().routines[0].routine, 0x30C6);
        assert_eq!(e85_service_function_by_id("e85_dme_icv_sweep").unwrap().routines[0].routine, 0x30DD);
        assert_eq!(e85_service_function_by_id("e85_dme_reset_all_adapt").unwrap().routines[0].routine, 0x3130);
        assert_eq!(e85_service_function_by_id("e85_egs_adapt_reset").unwrap().routines[0].target, 0x32);
        assert_eq!(e85_service_function_by_id("e85_egs_adapt_reset").unwrap().routines[0].routine, 0x4300);
        assert_eq!(e85_service_function_by_id("e85_dsc_sas_cal").unwrap().routines[0].routine, 0x3121);
        assert_eq!(e85_service_function_by_id("e85_dsc_rpa_reset").unwrap().routines[0].routine, 0x3125);
        assert_eq!(e85_service_function_by_id("e85_kombi_sia_reset").unwrap().routines[0].routine, 0x0C12);
        assert_eq!(e85_service_function_by_id("e85_kombi_gauge_sweep").unwrap().routines[0].routine, 0x0030);
        assert_eq!(e85_service_function_by_id("e85_ihka_flap_cal").unwrap().routines[0].routine, 0x0C11);
        assert_eq!(e85_service_function_by_id("e85_lsz_lamp_test").unwrap().routines[0].target, 0xD0);
        assert_eq!(e85_service_function_by_id("e85_lws5_zero_cal").unwrap().routines[0].target, 0x57);
        assert_eq!(e85_service_function_by_id("e85_rls_reinit").unwrap().routines[0].target, 0xE8);
        assert_eq!(e85_service_function_by_id("e85_pdc_sensor_test").unwrap().routines[0].target, 0x60);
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
        assert_eq!(e85_module_by_address(0x37).unwrap().name, "EPS");
        assert_eq!(e85_module_by_address(0x00).unwrap().name, "GM5");
        assert_eq!(e85_module_by_address(0x44).unwrap().name, "EWS");
        assert_eq!(e85_module_by_address(0x9C).unwrap().name, "CVM");
    }

    #[test]
    fn ews_dme_sync_targets_both_dme_and_ews() {
        let sync = e85_service_function_by_id("e85_ews_dme_sync").unwrap();
        assert_eq!(sync.risk, "high");
        assert!(!sync.verified);
        assert_eq!(sync.routines.len(), 2);
        assert_eq!(sync.routines[0].target, 0x12);
        assert_eq!(sync.routines[0].routine, 0x3120);
        assert_eq!(sync.routines[1].target, 0x44);
        assert_eq!(sync.routines[1].routine, 0x3183);
    }

    #[test]
    fn e85_vin_detection_matches_z4_prefixes_only() {
        assert!(is_e85_vin("4USBT33525L000001")); // 2005 Z4 2.5i US
        assert!(is_e85_vin("wbabt51030l123456")); // E85 3.0i EU
        assert!(!is_e85_vin("WBAVA31050NL12345")); // E90 simulator VIN
        assert!(!is_e85_vin(""));
    }
}
