/* GENERATED FILE — do not edit.
 * Source: community/profiles/*.toml
 * Regenerate: python3 scripts/gen_signal_index.py
 *
 * Loaded by index.html as a plain script because the Tauri webview
 * cannot fetch a relative asset path. v3_signal_index.js turns this
 * into the index signal_library.build() consumes.
 */
window.beeemuuSignalIndexData = {
  "generated_by": "scripts/gen_signal_index.py",
  "note": "Generated file — do not edit by hand. Re-run `python3 scripts/gen_signal_index.py` after changing a community profile. `src/js/signal_library.js` grades each signal's confidence from its query form and any [needs verification] note in its label.",
  "profiles": [
    {
      "id": "b48",
      "label": "B48/B46 2.0 turbo I4 (modular B-family, F/G-series) [community, needs verification]",
      "param": [
        {
          "decode": "u16_quarter",
          "id": "rpm",
          "label": "Engine speed",
          "max": 7000.0,
          "min": 0.0,
          "query": "obd:0C",
          "target": 18,
          "unit": "rpm"
        },
        {
          "decode": "temp_u8",
          "id": "coolant",
          "label": "Coolant temp",
          "max": 150.0,
          "min": -40.0,
          "query": "obd:05",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "iat",
          "label": "Intake air temp (post-IC)",
          "max": 100.0,
          "min": -40.0,
          "query": "obd:0F",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u8",
          "id": "map",
          "label": "Manifold pressure (abs)",
          "max": 255.0,
          "min": 0.0,
          "query": "obd:0B",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "u8",
          "id": "baro",
          "label": "Barometric pressure",
          "max": 110.0,
          "min": 60.0,
          "query": "obd:33",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "percent_a",
          "id": "load",
          "label": "Engine load",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:04",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "percent_a",
          "id": "throttle",
          "label": "Throttle position",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:11",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "u8",
          "id": "speed",
          "label": "Vehicle speed",
          "max": 300.0,
          "min": 0.0,
          "query": "obd:0D",
          "target": 18,
          "unit": "km/h"
        },
        {
          "decode": "u16_milli",
          "id": "volt",
          "label": "Module voltage",
          "max": 16.0,
          "min": 8.0,
          "query": "obd:42",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "temp_u8",
          "id": "ambient",
          "label": "Ambient temp",
          "max": 60.0,
          "min": -40.0,
          "query": "obd:46",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u16_tenths",
          "id": "battery_v",
          "label": "Battery voltage (DME) [needs verification]",
          "max": 16.0,
          "min": 8.0,
          "query": "did:4002",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "u16_tenths",
          "id": "hpfp_rail",
          "label": "HPFP rail pressure [needs verification]",
          "max": 25.5,
          "min": 0.0,
          "query": "did:44F0",
          "target": 18,
          "unit": "MPa"
        },
        {
          "decode": "u16_tenths",
          "id": "boost_cmd",
          "label": "Boost command (relative) [needs verification]",
          "max": 300.0,
          "min": -100.0,
          "query": "did:4367",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "u16_div100",
          "id": "maf",
          "label": "Mass air flow [needs verification]",
          "max": 655.35,
          "min": 0.0,
          "query": "did:4077",
          "target": 18,
          "unit": "kg/h"
        },
        {
          "decode": "u16_div100",
          "id": "ambient_pres",
          "label": "Ambient pressure (DME) [needs verification]",
          "max": 110.0,
          "min": 60.0,
          "query": "did:4003",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "s16_div4",
          "id": "dme_temp",
          "label": "DME temperature (signed, 0.25C resolution) [needs verification]",
          "max": 150.0,
          "min": -40.0,
          "query": "did:4001",
          "target": 18,
          "unit": "C"
        },
        {
          "decode": "s16_div100",
          "id": "eng_torque",
          "label": "Engine torque (signed) [needs verification]",
          "max": 327.67,
          "min": -327.68,
          "query": "did:4500",
          "target": 18,
          "unit": "Nm"
        },
        {
          "decode": "u8_div100",
          "id": "lambda_1",
          "label": "Lambda bank 1 [needs verification]",
          "max": 1.5,
          "min": 0.5,
          "query": "did:400B",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_div100",
          "id": "inj_time",
          "label": "Injection time (per cylinder) [needs verification, UDS only]",
          "max": 2.55,
          "min": 0.0,
          "query": "did:4363",
          "target": 18,
          "unit": "ms"
        },
        {
          "decode": "u8_enum",
          "id": "gear",
          "label": "Gear position (EGS) [needs verification, UDS only]",
          "max": 15.0,
          "min": 0.0,
          "query": "did:DA0A",
          "target": 24,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "engine_state",
          "label": "Engine state (DME) [needs verification, UDS only]",
          "max": 5.0,
          "min": 0.0,
          "query": "did:4004",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "knock_detect",
          "label": "Knock detection (DME) [needs verification, UDS only]",
          "max": 3.0,
          "min": 0.0,
          "query": "did:401F",
          "target": 18,
          "unit": ""
        }
      ]
    },
    {
      "id": "b58",
      "label": "B58 3.0 turbo I6 (DME 8.x, F/G-series) [community, OBDb-verified DIDs]",
      "param": [
        {
          "decode": "u16_quarter",
          "id": "rpm",
          "label": "Engine speed",
          "max": 7000.0,
          "min": 0.0,
          "query": "obd:0C",
          "target": 18,
          "unit": "rpm"
        },
        {
          "decode": "temp_u8",
          "id": "coolant",
          "label": "Coolant temp",
          "max": 150.0,
          "min": -40.0,
          "query": "obd:05",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "iat",
          "label": "Intake air temp (post-IC)",
          "max": 100.0,
          "min": -40.0,
          "query": "obd:0F",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u8",
          "id": "map",
          "label": "Manifold pressure (abs)",
          "max": 255.0,
          "min": 0.0,
          "query": "obd:0B",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "u8",
          "id": "baro",
          "label": "Barometric pressure",
          "max": 110.0,
          "min": 60.0,
          "query": "obd:33",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "percent_a",
          "id": "load",
          "label": "Engine load",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:04",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "percent_a",
          "id": "throttle",
          "label": "Throttle position",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:11",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "u8",
          "id": "speed",
          "label": "Vehicle speed",
          "max": 300.0,
          "min": 0.0,
          "query": "obd:0D",
          "target": 18,
          "unit": "km/h"
        },
        {
          "decode": "u16_milli",
          "id": "volt",
          "label": "Module voltage",
          "max": 16.0,
          "min": 8.0,
          "query": "obd:42",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "temp_u8",
          "id": "ambient",
          "label": "Ambient temp",
          "max": 60.0,
          "min": -40.0,
          "query": "obd:46",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u16_tenths",
          "id": "battery_v",
          "label": "Battery voltage (DME)",
          "max": 16.0,
          "min": 8.0,
          "query": "did:4002",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "u16_tenths",
          "id": "hpfp_rail",
          "label": "HPFP rail pressure",
          "max": 25.5,
          "min": 0.0,
          "query": "did:44F0",
          "target": 18,
          "unit": "MPa"
        },
        {
          "decode": "u16_tenths",
          "id": "boost_cmd",
          "label": "Boost command (relative)",
          "max": 300.0,
          "min": -100.0,
          "query": "did:4367",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "u16_div100",
          "id": "maf",
          "label": "Mass air flow",
          "max": 655.35,
          "min": 0.0,
          "query": "did:4077",
          "target": 18,
          "unit": "kg/h"
        },
        {
          "decode": "u16_div100",
          "id": "ambient_pres",
          "label": "Ambient pressure (DME)",
          "max": 110.0,
          "min": 60.0,
          "query": "did:4003",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "s16_div4",
          "id": "dme_temp",
          "label": "DME temperature (signed, 0.25C resolution)",
          "max": 150.0,
          "min": -40.0,
          "query": "did:4001",
          "target": 18,
          "unit": "C"
        },
        {
          "decode": "s16_div100",
          "id": "eng_torque",
          "label": "Engine torque (signed)",
          "max": 327.67,
          "min": -327.68,
          "query": "did:4500",
          "target": 18,
          "unit": "Nm"
        },
        {
          "decode": "u8_div100",
          "id": "lambda_1",
          "label": "Lambda bank 1",
          "max": 1.5,
          "min": 0.5,
          "query": "did:400B",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_div100",
          "id": "inj_time",
          "label": "Injection time (per cylinder) [needs verification, UDS only]",
          "max": 2.55,
          "min": 0.0,
          "query": "did:4363",
          "target": 18,
          "unit": "ms"
        },
        {
          "decode": "u8_enum",
          "id": "gear",
          "label": "Gear position (EGS)",
          "max": 15.0,
          "min": 0.0,
          "query": "did:DA0A",
          "target": 24,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "engine_state",
          "label": "Engine state (DME) [needs verification]",
          "max": 5.0,
          "min": 0.0,
          "query": "did:4004",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "knock_detect",
          "label": "Knock detection (DME) [needs verification]",
          "max": 3.0,
          "min": 0.0,
          "query": "did:401F",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u16_fiftieths",
          "id": "inj_duty",
          "label": "Injector duty cycle (DME) [needs verification, UDS only]",
          "max": 100.0,
          "min": 0.0,
          "query": "did:4402",
          "target": 18,
          "unit": "%"
        }
      ]
    },
    {
      "id": "e85_ms45_kwp_factory",
      "label": "E85 Z4 M54 — MS45.0 KWP2000 Factory (0x21/0x22 + OBD-II) [PRG]",
      "param": [
        {
          "decode": "u16_quarter",
          "id": "rpm_obd",
          "label": "Engine speed (OBD)",
          "max": 7000.0,
          "min": 0.0,
          "query": "obd:0C",
          "target": 18,
          "unit": "rpm"
        },
        {
          "decode": "u16_div100",
          "id": "maf_obd",
          "label": "Mass air flow (OBD)",
          "max": 300.0,
          "min": 0.0,
          "query": "obd:10",
          "target": 18,
          "unit": "g/s"
        },
        {
          "decode": "temp_u8",
          "id": "coolant_obd",
          "label": "Coolant temp (OBD)",
          "max": 150.0,
          "min": -40.0,
          "query": "obd:05",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "iat_obd",
          "label": "Intake air temp (OBD)",
          "max": 80.0,
          "min": -40.0,
          "query": "obd:0F",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "timing_u8",
          "id": "timing_obd",
          "label": "Ignition timing advance (OBD)",
          "max": 60.0,
          "min": -20.0,
          "query": "obd:0E",
          "target": 18,
          "unit": "°"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "stft_b1",
          "label": "STFT Bank 1 (OBD)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:06",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "ltft_b1",
          "label": "LTFT Bank 1 (OBD)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:07",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "stft_b2",
          "label": "STFT Bank 2 (OBD)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:08",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "ltft_b2",
          "label": "LTFT Bank 2 (OBD)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:09",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "u8_enum",
          "id": "ms45_ews_sync_mode",
          "label": "EWS3 Sync Status (STATUS_SYNC_MODE 21 06)",
          "max": 33.0,
          "min": 0.0,
          "query": "local:06",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "ms45_ews_lock",
          "label": "EWS Immobiliser Lock (STATUS_EWS_LOCK 21 49)",
          "max": 1.0,
          "min": 0.0,
          "query": "local:49",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u16",
          "id": "ms45_readiness_raw",
          "label": "OBD Readiness Flags (STATUS_READINESS 21 05)",
          "max": 65535.0,
          "min": 0.0,
          "query": "local:05",
          "target": 18,
          "unit": "raw"
        },
        {
          "decode": "temp_u8",
          "id": "ms45_kwp_iat",
          "label": "Intake Air Temp Raw (STATUS_AN_LUFTTEMPERATUR 21 54)",
          "max": 120.0,
          "min": -40.0,
          "query": "local:54",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "ms45_kwp_coolant",
          "label": "Engine Coolant Temp Raw (STATUS_MOTORTEMPERATUR 21 55)",
          "max": 150.0,
          "min": -40.0,
          "query": "local:55",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u8_tenths",
          "id": "ms45_kwp_ubatt",
          "label": "Battery Voltage KWP (STATUS_UBATT 21 A3)",
          "max": 16.0,
          "min": 8.0,
          "query": "local:A3",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "u16_div100",
          "id": "ms45_kwp_inj_time",
          "label": "Injection Pulse Raw (STATUS_ZEIT_EINSPRITZ 21 4C)",
          "max": 50.0,
          "min": 0.0,
          "query": "local:4C",
          "target": 18,
          "unit": "ms"
        },
        {
          "decode": "percent_a",
          "id": "ms45_kwp_o2_heat_v1",
          "label": "O2 Heater Pre-Cat B1 (STATUS_L_SONDE_HEIZUNG_V_1 21 44)",
          "max": 100.0,
          "min": 0.0,
          "query": "local:44",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "percent_a",
          "id": "ms45_kwp_o2_heat_v2",
          "label": "O2 Heater Pre-Cat B2 (STATUS_L_SONDE_HEIZUNG_V_2 21 43)",
          "max": 100.0,
          "min": 0.0,
          "query": "local:43",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "percent_a",
          "id": "ms45_kwp_o2_heat_h1",
          "label": "O2 Heater Post-Cat B1 (STATUS_L_SONDE_HEIZUNG_H_1 21 42)",
          "max": 100.0,
          "min": 0.0,
          "query": "local:42",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "percent_a",
          "id": "ms45_kwp_o2_heat_h2",
          "label": "O2 Heater Post-Cat B2 (STATUS_L_SONDE_HEIZUNG_H_2 21 41)",
          "max": 100.0,
          "min": 0.0,
          "query": "local:41",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "u8_enum",
          "id": "ms45_sys_sec_air",
          "label": "Secondary Air System Check (21 20)",
          "max": 7.0,
          "min": 0.0,
          "query": "local:20",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "ms45_sys_dmtl",
          "label": "DMTL EVAP Leak Check (21 DA)",
          "max": 7.0,
          "min": 0.0,
          "query": "local:DA",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "ms45_sys_o2",
          "label": "O2 Sensor System Check (21 DF)",
          "max": 7.0,
          "min": 0.0,
          "query": "local:DF",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "s16",
          "id": "ms45_rough_cyl1",
          "label": "Roughness Cyl 1 (22 4003 @0)",
          "max": 500.0,
          "min": -500.0,
          "query": "did:4003",
          "target": 18,
          "unit": "raw"
        },
        {
          "decode": "s16",
          "id": "ms45_rough_cyl2",
          "label": "Roughness Cyl 2 (22 4003 @2)",
          "max": 500.0,
          "min": -500.0,
          "query": "did:4003",
          "target": 18,
          "unit": "raw"
        },
        {
          "decode": "s16",
          "id": "ms45_rough_cyl3",
          "label": "Roughness Cyl 3 (22 4003 @4)",
          "max": 500.0,
          "min": -500.0,
          "query": "did:4003",
          "target": 18,
          "unit": "raw"
        },
        {
          "decode": "s16",
          "id": "ms45_rough_cyl4",
          "label": "Roughness Cyl 4 (22 4003 @6)",
          "max": 500.0,
          "min": -500.0,
          "query": "did:4003",
          "target": 18,
          "unit": "raw"
        },
        {
          "decode": "s16",
          "id": "ms45_rough_cyl5",
          "label": "Roughness Cyl 5 (22 4003 @8)",
          "max": 500.0,
          "min": -500.0,
          "query": "did:4003",
          "target": 18,
          "unit": "raw"
        },
        {
          "decode": "s16",
          "id": "ms45_rough_cyl6",
          "label": "Roughness Cyl 6 (22 4003 @10)",
          "max": 500.0,
          "min": -500.0,
          "query": "did:4003",
          "target": 18,
          "unit": "raw"
        },
        {
          "decode": "s16",
          "id": "ms45_vanos_in_adapt",
          "label": "VANOS Intake Cam Adaptation (22 4006 @0)",
          "max": 500.0,
          "min": -500.0,
          "query": "did:4006",
          "target": 18,
          "unit": "raw"
        },
        {
          "decode": "s16",
          "id": "ms45_vanos_ex_adapt",
          "label": "VANOS Exhaust Cam Adaptation (22 4006 @2)",
          "max": 500.0,
          "min": -500.0,
          "query": "did:4006",
          "target": 18,
          "unit": "raw"
        },
        {
          "decode": "s16",
          "id": "ms45_mix_adapt_b1",
          "label": "Mixture Adaptation Bank 1 (22 400A @0)",
          "max": 500.0,
          "min": -500.0,
          "query": "did:400A",
          "target": 18,
          "unit": "raw"
        },
        {
          "decode": "s16",
          "id": "ms45_mix_adapt_b2",
          "label": "Mixture Adaptation Bank 2 (22 400A @2)",
          "max": 500.0,
          "min": -500.0,
          "query": "did:400A",
          "target": 18,
          "unit": "raw"
        }
      ]
    },
    {
      "id": "e85_dsc_mk60_factory",
      "label": "E85 Z4 Chassis — DSC MK60 (0x29 KWP2000 0x21/0x22) [PRG]",
      "param": [
        {
          "decode": "u8",
          "id": "dme_speed",
          "label": "Vehicle speed (DME ref)",
          "max": 300.0,
          "min": 0.0,
          "query": "obd:0D",
          "target": 18,
          "unit": "km/h"
        },
        {
          "decode": "u16_quarter",
          "id": "dme_rpm",
          "label": "Engine speed (DME ref)",
          "max": 7000.0,
          "min": 0.0,
          "query": "obd:0C",
          "target": 18,
          "unit": "rpm"
        },
        {
          "decode": "u16",
          "id": "dsc_wheel_fl",
          "label": "Wheel Speed FL (21 07 @0)",
          "max": 65535.0,
          "min": 0.0,
          "query": "local:07",
          "target": 41,
          "unit": "raw"
        },
        {
          "decode": "u16",
          "id": "dsc_wheel_fr",
          "label": "Wheel Speed FR (21 07 @2)",
          "max": 65535.0,
          "min": 0.0,
          "query": "local:07",
          "target": 41,
          "unit": "raw"
        },
        {
          "decode": "u16",
          "id": "dsc_wheel_rl",
          "label": "Wheel Speed RL (21 07 @4)",
          "max": 65535.0,
          "min": 0.0,
          "query": "local:07",
          "target": 41,
          "unit": "raw"
        },
        {
          "decode": "u16",
          "id": "dsc_wheel_rr",
          "label": "Wheel Speed RR (21 07 @6)",
          "max": 65535.0,
          "min": 0.0,
          "query": "local:07",
          "target": 41,
          "unit": "raw"
        },
        {
          "decode": "u8",
          "id": "dsc_switches",
          "label": "DSC Switches & Brake Light (STATUS_SCHALTER 21 05)",
          "max": 255.0,
          "min": 0.0,
          "query": "local:05",
          "target": 41,
          "unit": "bits"
        },
        {
          "decode": "s16",
          "id": "dsc_sensors",
          "label": "Yaw / Lat-G / Pressure Block (STATUS_SENSOREN 21 06)",
          "max": 32767.0,
          "min": -32768.0,
          "query": "local:06",
          "target": 41,
          "unit": "raw"
        },
        {
          "decode": "s16",
          "id": "dsc_sensor_offsets",
          "label": "DSC Sensor Zero Offsets (STATUS_SENSOREN_OFFSET 21 02)",
          "max": 32767.0,
          "min": -32768.0,
          "query": "local:02",
          "target": 41,
          "unit": "raw"
        },
        {
          "decode": "u8",
          "id": "dsc_rpa_status",
          "label": "Flat Tire Monitor RPA (STATUS_LESEN_RPA 21 04)",
          "max": 255.0,
          "min": 0.0,
          "query": "local:04",
          "target": 41,
          "unit": "raw"
        },
        {
          "decode": "s16",
          "id": "dsc_can_lws_angle",
          "label": "Steering Angle Sensor CAN LWS (22 01F5)",
          "max": 32767.0,
          "min": -32768.0,
          "query": "did:01F5",
          "target": 41,
          "unit": "raw"
        },
        {
          "decode": "u16",
          "id": "dsc_can_dme1",
          "label": "DME-to-DSC CAN Frame 1 (22 0316)",
          "max": 65535.0,
          "min": 0.0,
          "query": "did:0316",
          "target": 41,
          "unit": "raw"
        },
        {
          "decode": "u16",
          "id": "dsc_can_egs1",
          "label": "EGS-to-DSC CAN Frame 1 (22 043F)",
          "max": 65535.0,
          "min": 0.0,
          "query": "did:043F",
          "target": 41,
          "unit": "raw"
        }
      ]
    },
    {
      "id": "e70_n62_example",
      "label": "E70 X5 4.8i (N62B48) — example, verify before trusting",
      "param": [
        {
          "decode": "u16_quarter",
          "id": "rpm",
          "label": "Engine speed",
          "max": 7000.0,
          "min": 0.0,
          "query": "obd:0C",
          "target": 18,
          "unit": "rpm"
        },
        {
          "decode": "temp_u8",
          "id": "coolant",
          "label": "Coolant temp",
          "max": 150.0,
          "min": -40.0,
          "query": "obd:05",
          "target": 18,
          "unit": "°C"
        }
      ]
    },
    {
      "id": "m52_ms41",
      "label": "M52 2.5/2.8 NA I6 (MS41 — E36 / Z3 / E39) [community]",
      "param": [
        {
          "decode": "u16_quarter",
          "id": "rpm",
          "label": "Engine speed",
          "max": 7000.0,
          "min": 0.0,
          "query": "obd:0C",
          "target": 18,
          "unit": "rpm"
        },
        {
          "decode": "u16_div100",
          "id": "maf",
          "label": "Mass air flow",
          "max": 350.0,
          "min": 0.0,
          "query": "obd:10",
          "target": 18,
          "unit": "g/s"
        },
        {
          "decode": "percent_a",
          "id": "load",
          "label": "Engine load",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:04",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "percent_a",
          "id": "throttle",
          "label": "Throttle position",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:11",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "temp_u8",
          "id": "coolant",
          "label": "Coolant temp",
          "max": 150.0,
          "min": -40.0,
          "query": "obd:05",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "iat",
          "label": "Intake air temp",
          "max": 80.0,
          "min": -40.0,
          "query": "obd:0F",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u8",
          "id": "speed",
          "label": "Vehicle speed",
          "max": 300.0,
          "min": 0.0,
          "query": "obd:0D",
          "target": 18,
          "unit": "km/h"
        },
        {
          "decode": "u16_milli",
          "id": "volt",
          "label": "Module voltage",
          "max": 16.0,
          "min": 8.0,
          "query": "obd:42",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "temp_u8",
          "id": "ambient",
          "label": "Ambient temp",
          "max": 60.0,
          "min": -40.0,
          "query": "obd:46",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u16",
          "id": "engine_runtime",
          "label": "Engine runtime",
          "max": 65535.0,
          "min": 0.0,
          "query": "obd:1F",
          "target": 18,
          "unit": "s"
        },
        {
          "decode": "timing_u8",
          "id": "timing_adv",
          "label": "Ignition timing advance",
          "max": 60.0,
          "min": -20.0,
          "query": "obd:0E",
          "target": 18,
          "unit": "°"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "stft_b1",
          "label": "Short-term fuel trim (Bank 1)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:06",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "ltft_b1",
          "label": "Long-term fuel trim (Bank 1)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:07",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "stft_b2",
          "label": "Short-term fuel trim (Bank 2)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:08",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "ltft_b2",
          "label": "Long-term fuel trim (Bank 2)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:09",
          "target": 18,
          "unit": "%"
        }
      ]
    },
    {
      "id": "m52tu_ms42",
      "label": "M52TU 2.5/2.8 NA I6 (MS42 — E46 / E39 / Z3) [community]",
      "param": [
        {
          "decode": "u16_quarter",
          "id": "rpm",
          "label": "Engine speed",
          "max": 7000.0,
          "min": 0.0,
          "query": "obd:0C",
          "target": 18,
          "unit": "rpm"
        },
        {
          "decode": "u16_div100",
          "id": "maf",
          "label": "Mass air flow",
          "max": 350.0,
          "min": 0.0,
          "query": "obd:10",
          "target": 18,
          "unit": "g/s"
        },
        {
          "decode": "percent_a",
          "id": "load",
          "label": "Engine load",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:04",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "percent_a",
          "id": "throttle",
          "label": "Throttle position",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:11",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "temp_u8",
          "id": "coolant",
          "label": "Coolant temp",
          "max": 150.0,
          "min": -40.0,
          "query": "obd:05",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "iat",
          "label": "Intake air temp",
          "max": 80.0,
          "min": -40.0,
          "query": "obd:0F",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "oil",
          "label": "Oil temp",
          "max": 160.0,
          "min": -40.0,
          "query": "obd:5C",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u8",
          "id": "speed",
          "label": "Vehicle speed",
          "max": 300.0,
          "min": 0.0,
          "query": "obd:0D",
          "target": 18,
          "unit": "km/h"
        },
        {
          "decode": "u16_milli",
          "id": "volt",
          "label": "Module voltage",
          "max": 16.0,
          "min": 8.0,
          "query": "obd:42",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "temp_u8",
          "id": "ambient",
          "label": "Ambient temp",
          "max": 60.0,
          "min": -40.0,
          "query": "obd:46",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "percent_a",
          "id": "evap_purge",
          "label": "Commanded EVAP purge",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:2E",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "u16",
          "id": "engine_runtime",
          "label": "Engine runtime",
          "max": 65535.0,
          "min": 0.0,
          "query": "obd:1F",
          "target": 18,
          "unit": "s"
        },
        {
          "decode": "timing_u8",
          "id": "timing_adv",
          "label": "Ignition timing advance",
          "max": 60.0,
          "min": -20.0,
          "query": "obd:0E",
          "target": 18,
          "unit": "°"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "stft_b1",
          "label": "Short-term fuel trim (Bank 1)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:06",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "ltft_b1",
          "label": "Long-term fuel trim (Bank 1)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:07",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "stft_b2",
          "label": "Short-term fuel trim (Bank 2)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:08",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "ltft_b2",
          "label": "Long-term fuel trim (Bank 2)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:09",
          "target": 18,
          "unit": "%"
        }
      ]
    },
    {
      "id": "m54_ms43",
      "label": "M54 2.5/3.0 NA I6 (MS43 — E46 / E39 / E53 / E83) [community]",
      "param": [
        {
          "decode": "u16_quarter",
          "id": "rpm",
          "label": "Engine speed",
          "max": 7000.0,
          "min": 0.0,
          "query": "obd:0C",
          "target": 18,
          "unit": "rpm"
        },
        {
          "decode": "u16_div100",
          "id": "maf",
          "label": "Mass air flow",
          "max": 350.0,
          "min": 0.0,
          "query": "obd:10",
          "target": 18,
          "unit": "g/s"
        },
        {
          "decode": "percent_a",
          "id": "load",
          "label": "Engine load",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:04",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "percent_a",
          "id": "throttle",
          "label": "Throttle position",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:11",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "temp_u8",
          "id": "coolant",
          "label": "Coolant temp",
          "max": 150.0,
          "min": -40.0,
          "query": "obd:05",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "iat",
          "label": "Intake air temp",
          "max": 80.0,
          "min": -40.0,
          "query": "obd:0F",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "oil",
          "label": "Oil temp",
          "max": 160.0,
          "min": -40.0,
          "query": "obd:5C",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u8",
          "id": "speed",
          "label": "Vehicle speed",
          "max": 300.0,
          "min": 0.0,
          "query": "obd:0D",
          "target": 18,
          "unit": "km/h"
        },
        {
          "decode": "u16_milli",
          "id": "volt",
          "label": "Module voltage",
          "max": 16.0,
          "min": 8.0,
          "query": "obd:42",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "temp_u8",
          "id": "ambient",
          "label": "Ambient temp",
          "max": 60.0,
          "min": -40.0,
          "query": "obd:46",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "percent_a",
          "id": "evap_purge",
          "label": "Commanded EVAP purge",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:2E",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "u16",
          "id": "engine_runtime",
          "label": "Engine runtime",
          "max": 65535.0,
          "min": 0.0,
          "query": "obd:1F",
          "target": 18,
          "unit": "s"
        },
        {
          "decode": "timing_u8",
          "id": "timing_adv",
          "label": "Ignition timing advance",
          "max": 60.0,
          "min": -20.0,
          "query": "obd:0E",
          "target": 18,
          "unit": "°"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "stft_b1",
          "label": "Short-term fuel trim (Bank 1)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:06",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "ltft_b1",
          "label": "Long-term fuel trim (Bank 1)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:07",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "stft_b2",
          "label": "Short-term fuel trim (Bank 2)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:08",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "ltft_b2",
          "label": "Long-term fuel trim (Bank 2)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:09",
          "target": 18,
          "unit": "%"
        }
      ]
    },
    {
      "id": "m54_ms45",
      "label": "M54 2.5/3.0 NA I6 (MS45.0/MS45.1) [community]",
      "param": [
        {
          "decode": "u16_quarter",
          "id": "rpm",
          "label": "Engine speed",
          "max": 7000.0,
          "min": 0.0,
          "query": "obd:0C",
          "target": 18,
          "unit": "rpm"
        },
        {
          "decode": "u16_div100",
          "id": "maf",
          "label": "Mass air flow",
          "max": 300.0,
          "min": 0.0,
          "query": "obd:10",
          "target": 18,
          "unit": "g/s"
        },
        {
          "decode": "percent_a",
          "id": "load",
          "label": "Engine load",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:04",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "percent_a",
          "id": "throttle",
          "label": "Throttle position",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:11",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "temp_u8",
          "id": "coolant",
          "label": "Coolant temp",
          "max": 150.0,
          "min": -40.0,
          "query": "obd:05",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "iat",
          "label": "Intake air temp",
          "max": 80.0,
          "min": -40.0,
          "query": "obd:0F",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "oil",
          "label": "Oil temp",
          "max": 160.0,
          "min": -40.0,
          "query": "obd:5C",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u8",
          "id": "speed",
          "label": "Vehicle speed",
          "max": 300.0,
          "min": 0.0,
          "query": "obd:0D",
          "target": 18,
          "unit": "km/h"
        },
        {
          "decode": "u16_milli",
          "id": "volt",
          "label": "Module voltage",
          "max": 16.0,
          "min": 8.0,
          "query": "obd:42",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "temp_u8",
          "id": "ambient",
          "label": "Ambient temp",
          "max": 60.0,
          "min": -40.0,
          "query": "obd:46",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "percent_a",
          "id": "evap_purge",
          "label": "Commanded EVAP purge",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:2E",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "u16",
          "id": "engine_runtime",
          "label": "Engine runtime",
          "max": 65535.0,
          "min": 0.0,
          "query": "obd:1F",
          "target": 18,
          "unit": "s"
        },
        {
          "decode": "timing_u8",
          "id": "timing_adv",
          "label": "Ignition timing advance",
          "max": 60.0,
          "min": -20.0,
          "query": "obd:0E",
          "target": 18,
          "unit": "°"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "stft_b1",
          "label": "Short-term fuel trim (Bank 1)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:06",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "ltft_b1",
          "label": "Long-term fuel trim (Bank 1)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:07",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "stft_b2",
          "label": "Short-term fuel trim (Bank 2)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:08",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "ltft_b2",
          "label": "Long-term fuel trim (Bank 2)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:09",
          "target": 18,
          "unit": "%"
        }
      ]
    },
    {
      "id": "n20",
      "label": "N20/N26 2.0 turbo I4 (MEVD17.2, F-series) [community, needs verification]",
      "param": [
        {
          "decode": "u16_quarter",
          "id": "rpm",
          "label": "Engine speed",
          "max": 7000.0,
          "min": 0.0,
          "query": "obd:0C",
          "target": 18,
          "unit": "rpm"
        },
        {
          "decode": "temp_u8",
          "id": "coolant",
          "label": "Coolant temp",
          "max": 150.0,
          "min": -40.0,
          "query": "obd:05",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "iat",
          "label": "Intake air temp (post-IC)",
          "max": 100.0,
          "min": -40.0,
          "query": "obd:0F",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u8",
          "id": "map",
          "label": "Manifold pressure (abs)",
          "max": 255.0,
          "min": 0.0,
          "query": "obd:0B",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "u8",
          "id": "baro",
          "label": "Barometric pressure",
          "max": 110.0,
          "min": 60.0,
          "query": "obd:33",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "percent_a",
          "id": "load",
          "label": "Engine load",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:04",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "percent_a",
          "id": "throttle",
          "label": "Throttle position",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:11",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "u8",
          "id": "speed",
          "label": "Vehicle speed",
          "max": 300.0,
          "min": 0.0,
          "query": "obd:0D",
          "target": 18,
          "unit": "km/h"
        },
        {
          "decode": "u16_milli",
          "id": "volt",
          "label": "Module voltage",
          "max": 16.0,
          "min": 8.0,
          "query": "obd:42",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "temp_u8",
          "id": "ambient",
          "label": "Ambient temp",
          "max": 60.0,
          "min": -40.0,
          "query": "obd:46",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u16_tenths",
          "id": "battery_v",
          "label": "Battery voltage (DME) [needs verification]",
          "max": 16.0,
          "min": 8.0,
          "query": "did:4002",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "u16_tenths",
          "id": "hpfp_rail",
          "label": "HPFP rail pressure [needs verification]",
          "max": 25.5,
          "min": 0.0,
          "query": "did:44F0",
          "target": 18,
          "unit": "MPa"
        },
        {
          "decode": "u16_tenths",
          "id": "boost_cmd",
          "label": "Boost command (relative) [needs verification]",
          "max": 300.0,
          "min": -100.0,
          "query": "did:4367",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "u16_div100",
          "id": "maf",
          "label": "Mass air flow [needs verification]",
          "max": 655.35,
          "min": 0.0,
          "query": "did:4077",
          "target": 18,
          "unit": "kg/h"
        },
        {
          "decode": "u16_div100",
          "id": "ambient_pres",
          "label": "Ambient pressure (DME) [needs verification]",
          "max": 110.0,
          "min": 60.0,
          "query": "did:4003",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "s16_div4",
          "id": "dme_temp",
          "label": "DME temperature (signed, 0.25C resolution) [needs verification]",
          "max": 150.0,
          "min": -40.0,
          "query": "did:4001",
          "target": 18,
          "unit": "C"
        },
        {
          "decode": "s16_div100",
          "id": "eng_torque",
          "label": "Engine torque (signed) [needs verification]",
          "max": 327.67,
          "min": -327.68,
          "query": "did:4500",
          "target": 18,
          "unit": "Nm"
        },
        {
          "decode": "u8_div100",
          "id": "lambda_1",
          "label": "Lambda bank 1 [needs verification]",
          "max": 1.5,
          "min": 0.5,
          "query": "did:400B",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_div100",
          "id": "inj_time",
          "label": "Injection time (per cylinder) [needs verification, UDS only]",
          "max": 2.55,
          "min": 0.0,
          "query": "did:4363",
          "target": 18,
          "unit": "ms"
        },
        {
          "decode": "u8_enum",
          "id": "gear",
          "label": "Gear position (EGS) [needs verification, UDS only]",
          "max": 15.0,
          "min": 0.0,
          "query": "did:DA0A",
          "target": 24,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "engine_state",
          "label": "Engine state (DME) [needs verification, UDS only]",
          "max": 5.0,
          "min": 0.0,
          "query": "did:4004",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "knock_detect",
          "label": "Knock detection (DME) [needs verification, UDS only]",
          "max": 3.0,
          "min": 0.0,
          "query": "did:401F",
          "target": 18,
          "unit": ""
        }
      ]
    },
    {
      "id": "n52",
      "label": "N52 2.5/3.0 NA I6 (MSV70/MSV80) [community]",
      "param": [
        {
          "decode": "u16_quarter",
          "id": "rpm",
          "label": "Engine speed",
          "max": 7000.0,
          "min": 0.0,
          "query": "obd:0C",
          "target": 18,
          "unit": "rpm"
        },
        {
          "decode": "temp_u8",
          "id": "coolant",
          "label": "Coolant temp",
          "max": 150.0,
          "min": -40.0,
          "query": "obd:05",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "oil",
          "label": "Oil temp",
          "max": 160.0,
          "min": -40.0,
          "query": "obd:5C",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "iat",
          "label": "Intake air temp",
          "max": 80.0,
          "min": -40.0,
          "query": "obd:0F",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "percent_a",
          "id": "load",
          "label": "Engine load",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:04",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "percent_a",
          "id": "throttle",
          "label": "Throttle position",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:11",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "u8",
          "id": "map",
          "label": "Manifold pressure",
          "max": 120.0,
          "min": 0.0,
          "query": "obd:0B",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "u8",
          "id": "speed",
          "label": "Vehicle speed",
          "max": 300.0,
          "min": 0.0,
          "query": "obd:0D",
          "target": 18,
          "unit": "km/h"
        },
        {
          "decode": "u16_milli",
          "id": "volt",
          "label": "Module voltage",
          "max": 16.0,
          "min": 8.0,
          "query": "obd:42",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "temp_u8",
          "id": "ambient",
          "label": "Ambient temp",
          "max": 60.0,
          "min": -40.0,
          "query": "obd:46",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u16_fiftieths",
          "id": "fuel_rate_lh",
          "label": "Engine fuel rate (L/h) [needs verification, N52/E9x bench]",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:5E",
          "target": 18,
          "unit": "L/h"
        },
        {
          "decode": "u32_be",
          "id": "engine_runtime",
          "label": "Engine runtime [needs verification, N52/E9x bench]",
          "max": 4294967295.0,
          "min": 0.0,
          "query": "obd:5F",
          "target": 18,
          "unit": "s"
        },
        {
          "decode": "u16_half",
          "id": "fuel_rate_gs",
          "label": "Engine fuel rate (g/s) [needs verification, N52/E9x bench]",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:62",
          "target": 18,
          "unit": "g/s"
        }
      ]
    },
    {
      "id": "n54",
      "label": "N54 3.0 twin-turbo I6 (MSD80/81) [community]",
      "param": [
        {
          "decode": "u16_quarter",
          "id": "rpm",
          "label": "Engine speed",
          "max": 7000.0,
          "min": 0.0,
          "query": "obd:0C",
          "target": 18,
          "unit": "rpm"
        },
        {
          "decode": "temp_u8",
          "id": "coolant",
          "label": "Coolant temp",
          "max": 150.0,
          "min": -40.0,
          "query": "obd:05",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "oil",
          "label": "Oil temp",
          "max": 160.0,
          "min": -40.0,
          "query": "obd:5C",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "iat",
          "label": "Intake air temp (post-IC)",
          "max": 100.0,
          "min": -40.0,
          "query": "obd:0F",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u8",
          "id": "map",
          "label": "Manifold pressure (abs)",
          "max": 255.0,
          "min": 0.0,
          "query": "obd:0B",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "u8",
          "id": "baro",
          "label": "Barometric pressure",
          "max": 110.0,
          "min": 60.0,
          "query": "obd:33",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "u16_times10",
          "id": "rail",
          "label": "Fuel rail pressure (HPFP)",
          "max": 25000.0,
          "min": 0.0,
          "query": "obd:23",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "percent_a",
          "id": "load",
          "label": "Engine load",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:04",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "percent_a",
          "id": "throttle",
          "label": "Throttle position",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:11",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "u8",
          "id": "speed",
          "label": "Vehicle speed",
          "max": 300.0,
          "min": 0.0,
          "query": "obd:0D",
          "target": 18,
          "unit": "km/h"
        },
        {
          "decode": "u16_milli",
          "id": "volt",
          "label": "Module voltage",
          "max": 16.0,
          "min": 8.0,
          "query": "obd:42",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "temp_u8",
          "id": "ambient",
          "label": "Ambient temp",
          "max": 60.0,
          "min": -40.0,
          "query": "obd:46",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u16_fiftieths",
          "id": "fuel_rate_lh",
          "label": "Engine fuel rate (L/h) [needs verification, N54/E9x bench]",
          "max": 200.0,
          "min": 0.0,
          "query": "obd:5E",
          "target": 18,
          "unit": "L/h"
        },
        {
          "decode": "u32_be",
          "id": "engine_runtime",
          "label": "Engine runtime [needs verification, N54/E9x bench]",
          "max": 4294967295.0,
          "min": 0.0,
          "query": "obd:5F",
          "target": 18,
          "unit": "s"
        },
        {
          "decode": "u16_half",
          "id": "fuel_rate_gs",
          "label": "Engine fuel rate (g/s) [needs verification, N54/E9x bench]",
          "max": 200.0,
          "min": 0.0,
          "query": "obd:62",
          "target": 18,
          "unit": "g/s"
        }
      ]
    },
    {
      "id": "n55",
      "label": "N55 3.0 turbo I6 (MSD81/MEVD17.2) [community, oil temp unverified]",
      "param": [
        {
          "decode": "u16_quarter",
          "id": "rpm",
          "label": "Engine speed",
          "max": 7000.0,
          "min": 0.0,
          "query": "obd:0C",
          "target": 18,
          "unit": "rpm"
        },
        {
          "decode": "temp_u8",
          "id": "coolant",
          "label": "Coolant temp",
          "max": 150.0,
          "min": -40.0,
          "query": "obd:05",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "oil",
          "label": "Oil temp [UNVERIFIED placeholder]",
          "max": 160.0,
          "min": -40.0,
          "query": "local:10",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "iat",
          "label": "Intake air temp (post-IC)",
          "max": 100.0,
          "min": -40.0,
          "query": "obd:0F",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u8",
          "id": "map",
          "label": "Manifold pressure (abs)",
          "max": 255.0,
          "min": 0.0,
          "query": "obd:0B",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "u8",
          "id": "baro",
          "label": "Barometric pressure",
          "max": 110.0,
          "min": 60.0,
          "query": "obd:33",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "percent_a",
          "id": "load",
          "label": "Engine load",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:04",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "percent_a",
          "id": "throttle",
          "label": "Throttle position",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:11",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "u8",
          "id": "speed",
          "label": "Vehicle speed",
          "max": 300.0,
          "min": 0.0,
          "query": "obd:0D",
          "target": 18,
          "unit": "km/h"
        },
        {
          "decode": "u16_milli",
          "id": "volt",
          "label": "Module voltage",
          "max": 16.0,
          "min": 8.0,
          "query": "obd:42",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "temp_u8",
          "id": "ambient",
          "label": "Ambient temp",
          "max": 60.0,
          "min": -40.0,
          "query": "obd:46",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u16_tenths",
          "id": "battery_v",
          "label": "Battery voltage (DME)",
          "max": 16.0,
          "min": 8.0,
          "query": "did:4002",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "u16_tenths",
          "id": "hpfp_rail",
          "label": "HPFP rail pressure",
          "max": 25.5,
          "min": 0.0,
          "query": "did:44F0",
          "target": 18,
          "unit": "MPa"
        },
        {
          "decode": "u16_tenths",
          "id": "boost_cmd",
          "label": "Boost command (relative)",
          "max": 300.0,
          "min": -100.0,
          "query": "did:4367",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "u16_div100",
          "id": "maf",
          "label": "Mass air flow",
          "max": 655.35,
          "min": 0.0,
          "query": "did:4077",
          "target": 18,
          "unit": "kg/h"
        },
        {
          "decode": "u16_div100",
          "id": "ambient_pres",
          "label": "Ambient pressure (DME)",
          "max": 110.0,
          "min": 60.0,
          "query": "did:4003",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "s16_div4",
          "id": "dme_temp",
          "label": "DME temperature (signed, 0.25C resolution)",
          "max": 150.0,
          "min": -40.0,
          "query": "did:4001",
          "target": 18,
          "unit": "C"
        },
        {
          "decode": "s16_div100",
          "id": "eng_torque",
          "label": "Engine torque (signed)",
          "max": 327.67,
          "min": -327.68,
          "query": "did:4500",
          "target": 18,
          "unit": "Nm"
        },
        {
          "decode": "u8_div100",
          "id": "lambda_1",
          "label": "Lambda bank 1",
          "max": 1.5,
          "min": 0.5,
          "query": "did:400B",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_div100",
          "id": "inj_time",
          "label": "Injection time (per cylinder) [needs verification, UDS only]",
          "max": 2.55,
          "min": 0.0,
          "query": "did:4363",
          "target": 18,
          "unit": "ms"
        },
        {
          "decode": "u8_enum",
          "id": "gear",
          "label": "Gear position (EGS) [UDS only]",
          "max": 15.0,
          "min": 0.0,
          "query": "did:DA0A",
          "target": 24,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "engine_state",
          "label": "Engine state (DME) [needs verification, UDS only]",
          "max": 5.0,
          "min": 0.0,
          "query": "did:4004",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "knock_detect",
          "label": "Knock detection (DME) [needs verification, UDS only]",
          "max": 3.0,
          "min": 0.0,
          "query": "did:401F",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "s16_div100",
          "id": "ltft_bank1",
          "label": "Long-term fuel trim, bank 1 (DME) [needs verification, UDS only]",
          "max": 25.0,
          "min": -25.0,
          "query": "did:1201",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "s16_div100",
          "id": "idle_adaptation",
          "label": "Idle adaptation (DME) [needs verification, UDS only]",
          "max": 25.0,
          "min": -25.0,
          "query": "did:1202",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "u16_fiftieths",
          "id": "inj_duty",
          "label": "Injector duty cycle (DME) [needs verification, UDS only]",
          "max": 100.0,
          "min": 0.0,
          "query": "did:4401",
          "target": 18,
          "unit": "%"
        }
      ]
    },
    {
      "id": "n57",
      "label": "N57 3.0 turbo diesel I6 (DDE, F-series) [community, needs verification]",
      "param": [
        {
          "decode": "u16_quarter",
          "id": "rpm",
          "label": "Engine speed",
          "max": 5500.0,
          "min": 0.0,
          "query": "obd:0C",
          "target": 18,
          "unit": "rpm"
        },
        {
          "decode": "temp_u8",
          "id": "coolant",
          "label": "Coolant temp",
          "max": 150.0,
          "min": -40.0,
          "query": "obd:05",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "oil",
          "label": "Oil temp [UNVERIFIED placeholder]",
          "max": 160.0,
          "min": -40.0,
          "query": "local:10",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "iat",
          "label": "Intake air temp (post-IC)",
          "max": 100.0,
          "min": -40.0,
          "query": "obd:0F",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u8",
          "id": "map",
          "label": "Manifold pressure (abs)",
          "max": 255.0,
          "min": 0.0,
          "query": "obd:0B",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "u8",
          "id": "baro",
          "label": "Barometric pressure",
          "max": 110.0,
          "min": 60.0,
          "query": "obd:33",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "percent_a",
          "id": "load",
          "label": "Engine load",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:04",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "percent_a",
          "id": "throttle",
          "label": "Throttle position (EGR/shutdown valve)",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:11",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "u8",
          "id": "speed",
          "label": "Vehicle speed",
          "max": 300.0,
          "min": 0.0,
          "query": "obd:0D",
          "target": 18,
          "unit": "km/h"
        },
        {
          "decode": "u16_milli",
          "id": "volt",
          "label": "Module voltage",
          "max": 16.0,
          "min": 8.0,
          "query": "obd:42",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "temp_u8",
          "id": "ambient",
          "label": "Ambient temp",
          "max": 60.0,
          "min": -40.0,
          "query": "obd:46",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u16_tenths",
          "id": "battery_v",
          "label": "Battery voltage (DDE) [needs verification]",
          "max": 16.0,
          "min": 8.0,
          "query": "did:4002",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "u16_tenths",
          "id": "hpfp_rail",
          "label": "Rail pressure (common rail) [needs verification]",
          "max": 250.0,
          "min": 0.0,
          "query": "did:44F0",
          "target": 18,
          "unit": "MPa"
        },
        {
          "decode": "u16_tenths",
          "id": "boost_cmd",
          "label": "Boost command (relative) [needs verification]",
          "max": 300.0,
          "min": -100.0,
          "query": "did:4367",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "u16_div100",
          "id": "maf",
          "label": "Mass air flow [needs verification]",
          "max": 655.35,
          "min": 0.0,
          "query": "did:4077",
          "target": 18,
          "unit": "kg/h"
        },
        {
          "decode": "u16_div100",
          "id": "ambient_pres",
          "label": "Ambient pressure (DDE) [needs verification]",
          "max": 110.0,
          "min": 60.0,
          "query": "did:4003",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "s16_div4",
          "id": "dme_temp",
          "label": "DDE temperature (signed, 0.25C resolution) [needs verification]",
          "max": 150.0,
          "min": -40.0,
          "query": "did:4001",
          "target": 18,
          "unit": "C"
        },
        {
          "decode": "s16_div100",
          "id": "eng_torque",
          "label": "Engine torque (signed) [needs verification]",
          "max": 327.67,
          "min": -327.68,
          "query": "did:4500",
          "target": 18,
          "unit": "Nm"
        },
        {
          "decode": "u8_div100",
          "id": "lambda_1",
          "label": "Lambda bank 1 [needs verification]",
          "max": 1.5,
          "min": 0.5,
          "query": "did:400B",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_div100",
          "id": "inj_time",
          "label": "Injection time (per cylinder) [needs verification, UDS only]",
          "max": 2.55,
          "min": 0.0,
          "query": "did:4363",
          "target": 18,
          "unit": "ms"
        },
        {
          "decode": "u8_enum",
          "id": "gear",
          "label": "Gear position (EGS) [needs verification, UDS only]",
          "max": 15.0,
          "min": 0.0,
          "query": "did:DA0A",
          "target": 24,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "engine_state",
          "label": "Engine state (DDE) [needs verification, UDS only]",
          "max": 5.0,
          "min": 0.0,
          "query": "did:4004",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "glow_plug",
          "label": "Glow plug state (DDE) [needs verification, UDS only]",
          "max": 3.0,
          "min": 0.0,
          "query": "did:4036",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "dpf_state",
          "label": "DPF state (DDE) [needs verification, UDS only]",
          "max": 3.0,
          "min": 0.0,
          "query": "did:4038",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "dpf_regen",
          "label": "DPF regeneration (DDE) [needs verification, UDS only]",
          "max": 3.0,
          "min": 0.0,
          "query": "did:4039",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "dpf_ash",
          "label": "DPF ash load (DDE) [needs verification, UDS only]",
          "max": 3.0,
          "min": 0.0,
          "query": "did:403A",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "dpf_soot",
          "label": "DPF soot load (DDE) [needs verification, UDS only]",
          "max": 3.0,
          "min": 0.0,
          "query": "did:403B",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "nox_sensor",
          "label": "NOx sensor state (DDE) [needs verification, UDS only]",
          "max": 3.0,
          "min": 0.0,
          "query": "did:403E",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "exhaust_temp",
          "label": "Exhaust temp sensor (DDE) [needs verification, UDS only]",
          "max": 3.0,
          "min": 0.0,
          "query": "did:4042",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "egr_cooler",
          "label": "EGR cooler efficiency (DDE) [needs verification, UDS only]",
          "max": 3.0,
          "min": 0.0,
          "query": "did:4047",
          "target": 18,
          "unit": ""
        }
      ]
    },
    {
      "id": "n62",
      "label": "N62 4.0–4.8 NA V8 (ME9.2) [community]",
      "param": [
        {
          "decode": "u16_quarter",
          "id": "rpm",
          "label": "Engine speed",
          "max": 6800.0,
          "min": 0.0,
          "query": "obd:0C",
          "target": 18,
          "unit": "rpm"
        },
        {
          "decode": "temp_u8",
          "id": "coolant",
          "label": "Coolant temp",
          "max": 150.0,
          "min": -40.0,
          "query": "obd:05",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "oil",
          "label": "Oil temp",
          "max": 160.0,
          "min": -40.0,
          "query": "obd:5C",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "iat",
          "label": "Intake air temp",
          "max": 80.0,
          "min": -40.0,
          "query": "obd:0F",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "percent_a",
          "id": "load",
          "label": "Engine load",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:04",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "percent_a",
          "id": "throttle",
          "label": "Throttle position",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:11",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "u8",
          "id": "map",
          "label": "Manifold pressure",
          "max": 120.0,
          "min": 0.0,
          "query": "obd:0B",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "u8",
          "id": "speed",
          "label": "Vehicle speed",
          "max": 300.0,
          "min": 0.0,
          "query": "obd:0D",
          "target": 18,
          "unit": "km/h"
        },
        {
          "decode": "u16_milli",
          "id": "volt",
          "label": "Module voltage",
          "max": 16.0,
          "min": 8.0,
          "query": "obd:42",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "temp_u8",
          "id": "ambient",
          "label": "Ambient temp",
          "max": 60.0,
          "min": -40.0,
          "query": "obd:46",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u16_fiftieths",
          "id": "fuel_rate_lh",
          "label": "Engine fuel rate (L/h)",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:5E",
          "target": 18,
          "unit": "L/h"
        },
        {
          "decode": "u32_be",
          "id": "engine_runtime",
          "label": "Engine runtime",
          "max": 4294967295.0,
          "min": 0.0,
          "query": "obd:5F",
          "target": 18,
          "unit": "s"
        },
        {
          "decode": "u16_half",
          "id": "fuel_rate_gs",
          "label": "Engine fuel rate (g/s)",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:62",
          "target": 18,
          "unit": "g/s"
        }
      ]
    },
    {
      "id": "s54_mss54",
      "label": "S54 3.2 NA I6 (MSS54 / MSS54HP — E46 M3 / Z4 M) [community]",
      "param": [
        {
          "decode": "u16_quarter",
          "id": "rpm",
          "label": "Engine speed",
          "max": 8200.0,
          "min": 0.0,
          "query": "obd:0C",
          "target": 18,
          "unit": "rpm"
        },
        {
          "decode": "u16_div100",
          "id": "maf",
          "label": "Mass air flow",
          "max": 350.0,
          "min": 0.0,
          "query": "obd:10",
          "target": 18,
          "unit": "g/s"
        },
        {
          "decode": "percent_a",
          "id": "load",
          "label": "Engine load",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:04",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "percent_a",
          "id": "throttle",
          "label": "Throttle position",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:11",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "temp_u8",
          "id": "coolant",
          "label": "Coolant temp",
          "max": 150.0,
          "min": -40.0,
          "query": "obd:05",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "iat",
          "label": "Intake air temp",
          "max": 80.0,
          "min": -40.0,
          "query": "obd:0F",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "oil",
          "label": "Oil temp",
          "max": 160.0,
          "min": -40.0,
          "query": "obd:5C",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u8",
          "id": "speed",
          "label": "Vehicle speed",
          "max": 300.0,
          "min": 0.0,
          "query": "obd:0D",
          "target": 18,
          "unit": "km/h"
        },
        {
          "decode": "u16_milli",
          "id": "volt",
          "label": "Module voltage",
          "max": 16.0,
          "min": 8.0,
          "query": "obd:42",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "temp_u8",
          "id": "ambient",
          "label": "Ambient temp",
          "max": 60.0,
          "min": -40.0,
          "query": "obd:46",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "percent_a",
          "id": "evap_purge",
          "label": "Commanded EVAP purge",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:2E",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "u16",
          "id": "engine_runtime",
          "label": "Engine runtime",
          "max": 65535.0,
          "min": 0.0,
          "query": "obd:1F",
          "target": 18,
          "unit": "s"
        },
        {
          "decode": "timing_u8",
          "id": "timing_adv",
          "label": "Ignition timing advance",
          "max": 60.0,
          "min": -20.0,
          "query": "obd:0E",
          "target": 18,
          "unit": "°"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "stft_b1",
          "label": "Short-term fuel trim (Bank 1)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:06",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "ltft_b1",
          "label": "Long-term fuel trim (Bank 1)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:07",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "stft_b2",
          "label": "Short-term fuel trim (Bank 2)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:08",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "fuel_trim_u8",
          "id": "ltft_b2",
          "label": "Long-term fuel trim (Bank 2)",
          "max": 25.0,
          "min": -25.0,
          "query": "obd:09",
          "target": 18,
          "unit": "%"
        }
      ]
    },
    {
      "id": "s55",
      "label": "S55 3.0 twin-turbo I6 (F80/F82/F87 M) [community, needs verification]",
      "param": [
        {
          "decode": "u16_quarter",
          "id": "rpm",
          "label": "Engine speed",
          "max": 7500.0,
          "min": 0.0,
          "query": "obd:0C",
          "target": 18,
          "unit": "rpm"
        },
        {
          "decode": "temp_u8",
          "id": "coolant",
          "label": "Coolant temp",
          "max": 150.0,
          "min": -40.0,
          "query": "obd:05",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "oil",
          "label": "Oil temp [UNVERIFIED placeholder]",
          "max": 160.0,
          "min": -40.0,
          "query": "local:10",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "iat",
          "label": "Intake air temp (post-IC)",
          "max": 100.0,
          "min": -40.0,
          "query": "obd:0F",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u8",
          "id": "map",
          "label": "Manifold pressure (abs)",
          "max": 255.0,
          "min": 0.0,
          "query": "obd:0B",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "u8",
          "id": "baro",
          "label": "Barometric pressure",
          "max": 110.0,
          "min": 60.0,
          "query": "obd:33",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "percent_a",
          "id": "load",
          "label": "Engine load",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:04",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "percent_a",
          "id": "throttle",
          "label": "Throttle position",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:11",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "u8",
          "id": "speed",
          "label": "Vehicle speed",
          "max": 300.0,
          "min": 0.0,
          "query": "obd:0D",
          "target": 18,
          "unit": "km/h"
        },
        {
          "decode": "u16_milli",
          "id": "volt",
          "label": "Module voltage",
          "max": 16.0,
          "min": 8.0,
          "query": "obd:42",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "temp_u8",
          "id": "ambient",
          "label": "Ambient temp",
          "max": 60.0,
          "min": -40.0,
          "query": "obd:46",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u16_tenths",
          "id": "battery_v",
          "label": "Battery voltage (DME) [needs verification]",
          "max": 16.0,
          "min": 8.0,
          "query": "did:4002",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "u16_tenths",
          "id": "hpfp_rail",
          "label": "HPFP rail pressure [needs verification]",
          "max": 30.0,
          "min": 0.0,
          "query": "did:44F0",
          "target": 18,
          "unit": "MPa"
        },
        {
          "decode": "u16_tenths",
          "id": "boost_cmd",
          "label": "Boost command (relative) [needs verification]",
          "max": 300.0,
          "min": -100.0,
          "query": "did:4367",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "u16_div100",
          "id": "maf",
          "label": "Mass air flow [needs verification]",
          "max": 655.35,
          "min": 0.0,
          "query": "did:4077",
          "target": 18,
          "unit": "kg/h"
        },
        {
          "decode": "u16_div100",
          "id": "ambient_pres",
          "label": "Ambient pressure (DME) [needs verification]",
          "max": 110.0,
          "min": 60.0,
          "query": "did:4003",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "s16_div4",
          "id": "dme_temp",
          "label": "DME temperature (signed, 0.25C resolution) [needs verification]",
          "max": 150.0,
          "min": -40.0,
          "query": "did:4001",
          "target": 18,
          "unit": "C"
        },
        {
          "decode": "s16_div100",
          "id": "eng_torque",
          "label": "Engine torque (signed) [needs verification]",
          "max": 327.67,
          "min": -327.68,
          "query": "did:4500",
          "target": 18,
          "unit": "Nm"
        },
        {
          "decode": "u8_div100",
          "id": "lambda_1",
          "label": "Lambda bank 1 [needs verification]",
          "max": 1.5,
          "min": 0.5,
          "query": "did:400B",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_div100",
          "id": "inj_time",
          "label": "Injection time (per cylinder) [needs verification, UDS only]",
          "max": 2.55,
          "min": 0.0,
          "query": "did:4363",
          "target": 18,
          "unit": "ms"
        },
        {
          "decode": "u8_enum",
          "id": "gear",
          "label": "Gear position (EGS) [needs verification, UDS only]",
          "max": 15.0,
          "min": 0.0,
          "query": "did:DA0A",
          "target": 24,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "engine_state",
          "label": "Engine state (DME) [needs verification, UDS only]",
          "max": 5.0,
          "min": 0.0,
          "query": "did:4004",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "knock_detect",
          "label": "Knock detection (DME) [needs verification, UDS only]",
          "max": 3.0,
          "min": 0.0,
          "query": "did:401F",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "s16_div100",
          "id": "ltft_bank1",
          "label": "Long-term fuel trim, bank 1 (DME) [needs verification, UDS only]",
          "max": 25.0,
          "min": -25.0,
          "query": "did:1201",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "s16_div100",
          "id": "idle_adaptation",
          "label": "Idle adaptation (DME) [needs verification, UDS only]",
          "max": 25.0,
          "min": -25.0,
          "query": "did:1202",
          "target": 18,
          "unit": "%"
        }
      ]
    },
    {
      "id": "s58",
      "label": "S58 3.0 twin-turbo I6 (G80/G82/F97/F98 M) [community, needs verification]",
      "param": [
        {
          "decode": "u16_quarter",
          "id": "rpm",
          "label": "Engine speed",
          "max": 7500.0,
          "min": 0.0,
          "query": "obd:0C",
          "target": 18,
          "unit": "rpm"
        },
        {
          "decode": "temp_u8",
          "id": "coolant",
          "label": "Coolant temp",
          "max": 150.0,
          "min": -40.0,
          "query": "obd:05",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "oil",
          "label": "Oil temp [UNVERIFIED placeholder]",
          "max": 160.0,
          "min": -40.0,
          "query": "local:10",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "temp_u8",
          "id": "iat",
          "label": "Intake air temp (post-IC)",
          "max": 100.0,
          "min": -40.0,
          "query": "obd:0F",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u8",
          "id": "map",
          "label": "Manifold pressure (abs)",
          "max": 255.0,
          "min": 0.0,
          "query": "obd:0B",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "u8",
          "id": "baro",
          "label": "Barometric pressure",
          "max": 110.0,
          "min": 60.0,
          "query": "obd:33",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "percent_a",
          "id": "load",
          "label": "Engine load",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:04",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "percent_a",
          "id": "throttle",
          "label": "Throttle position",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:11",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "u8",
          "id": "speed",
          "label": "Vehicle speed",
          "max": 300.0,
          "min": 0.0,
          "query": "obd:0D",
          "target": 18,
          "unit": "km/h"
        },
        {
          "decode": "u16_milli",
          "id": "volt",
          "label": "Module voltage",
          "max": 16.0,
          "min": 8.0,
          "query": "obd:42",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "temp_u8",
          "id": "ambient",
          "label": "Ambient temp",
          "max": 60.0,
          "min": -40.0,
          "query": "obd:46",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "u16_tenths",
          "id": "battery_v",
          "label": "Battery voltage (DME) [needs verification]",
          "max": 16.0,
          "min": 8.0,
          "query": "did:4002",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "u16_tenths",
          "id": "hpfp_rail",
          "label": "HPFP rail pressure [needs verification]",
          "max": 30.0,
          "min": 0.0,
          "query": "did:44F0",
          "target": 18,
          "unit": "MPa"
        },
        {
          "decode": "u16_tenths",
          "id": "boost_cmd",
          "label": "Boost command (relative) [needs verification]",
          "max": 300.0,
          "min": -100.0,
          "query": "did:4367",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "u16_div100",
          "id": "maf",
          "label": "Mass air flow [needs verification]",
          "max": 655.35,
          "min": 0.0,
          "query": "did:4077",
          "target": 18,
          "unit": "kg/h"
        },
        {
          "decode": "u16_div100",
          "id": "ambient_pres",
          "label": "Ambient pressure (DME) [needs verification]",
          "max": 110.0,
          "min": 60.0,
          "query": "did:4003",
          "target": 18,
          "unit": "kPa"
        },
        {
          "decode": "s16_div4",
          "id": "dme_temp",
          "label": "DME temperature (signed, 0.25C resolution) [needs verification]",
          "max": 150.0,
          "min": -40.0,
          "query": "did:4001",
          "target": 18,
          "unit": "C"
        },
        {
          "decode": "s16_div100",
          "id": "eng_torque",
          "label": "Engine torque (signed) [needs verification]",
          "max": 327.67,
          "min": -327.68,
          "query": "did:4500",
          "target": 18,
          "unit": "Nm"
        },
        {
          "decode": "u8_div100",
          "id": "lambda_1",
          "label": "Lambda bank 1 [needs verification]",
          "max": 1.5,
          "min": 0.5,
          "query": "did:400B",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_div100",
          "id": "inj_time",
          "label": "Injection time (per cylinder) [needs verification, UDS only]",
          "max": 2.55,
          "min": 0.0,
          "query": "did:4363",
          "target": 18,
          "unit": "ms"
        },
        {
          "decode": "u8_enum",
          "id": "gear",
          "label": "Gear position (EGS) [needs verification, UDS only]",
          "max": 15.0,
          "min": 0.0,
          "query": "did:DA0A",
          "target": 24,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "engine_state",
          "label": "Engine state (DME) [needs verification, UDS only]",
          "max": 5.0,
          "min": 0.0,
          "query": "did:4004",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "knock_detect",
          "label": "Knock detection (DME) [needs verification, UDS only]",
          "max": 3.0,
          "min": 0.0,
          "query": "did:401F",
          "target": 18,
          "unit": ""
        }
      ]
    },
    {
      "id": "test_plugin",
      "label": "Test Plugin Profile [community]",
      "param": [
        {
          "decode": "u8_enum",
          "id": "test_gear",
          "label": "Test Gear Position",
          "max": 15.0,
          "min": 0.0,
          "query": "did:DA0A",
          "target": 24,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "test_engine_state",
          "label": "Test Engine State",
          "max": 5.0,
          "min": 0.0,
          "query": "did:4004",
          "target": 18,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "test_gear",
          "label": "Test Gear Position",
          "max": 15.0,
          "min": 0.0,
          "query": "did:DA0A",
          "target": 24,
          "unit": ""
        },
        {
          "decode": "u8_enum",
          "id": "test_engine_state",
          "label": "Test Engine State",
          "max": 5.0,
          "min": 0.0,
          "query": "did:4004",
          "target": 18,
          "unit": ""
        }
      ]
    },
    {
      "id": "zf_5hp19_egs",
      "label": "ZF 5HP19 Automatic (EGS 0x18 — E85 Z4 / E46) [community]",
      "param": [
        {
          "decode": "u16_quarter",
          "id": "rpm",
          "label": "Engine speed (DME)",
          "max": 7000.0,
          "min": 0.0,
          "query": "obd:0C",
          "target": 18,
          "unit": "rpm"
        },
        {
          "decode": "temp_u8",
          "id": "coolant",
          "label": "Coolant temp (DME)",
          "max": 150.0,
          "min": -40.0,
          "query": "obd:05",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "percent_a",
          "id": "load",
          "label": "Engine load (DME)",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:04",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "percent_a",
          "id": "throttle",
          "label": "Throttle position (DME)",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:11",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "u8",
          "id": "speed",
          "label": "Vehicle speed",
          "max": 300.0,
          "min": 0.0,
          "query": "obd:0D",
          "target": 18,
          "unit": "km/h"
        },
        {
          "decode": "u16_milli",
          "id": "volt",
          "label": "Module voltage",
          "max": 16.0,
          "min": 8.0,
          "query": "obd:42",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "temp_u8",
          "id": "egs_atf_temp",
          "label": "ATF oil temp (5HP19) [unverified]",
          "max": 150.0,
          "min": -40.0,
          "query": "local:01",
          "target": 24,
          "unit": "°C"
        },
        {
          "decode": "u8_enum",
          "id": "egs_gear",
          "label": "Engaged gear (5HP19) [unverified]",
          "max": 15.0,
          "min": 0.0,
          "query": "local:02",
          "target": 24,
          "unit": ""
        },
        {
          "decode": "u16",
          "id": "egs_turbine_rpm",
          "label": "Turbine input speed (5HP19) [unverified]",
          "max": 7000.0,
          "min": 0.0,
          "query": "local:03",
          "target": 24,
          "unit": "rpm"
        },
        {
          "decode": "u16",
          "id": "egs_output_rpm",
          "label": "Output shaft speed (5HP19) [unverified]",
          "max": 7000.0,
          "min": 0.0,
          "query": "local:04",
          "target": 24,
          "unit": "rpm"
        },
        {
          "decode": "u8_enum",
          "id": "egs_tcc_state",
          "label": "Torque converter lock-up (5HP19) [unverified]",
          "max": 2.0,
          "min": 0.0,
          "query": "local:05",
          "target": 24,
          "unit": ""
        },
        {
          "decode": "u16",
          "id": "egs_line_pressure_ma",
          "label": "EDS1 line pressure solenoid (5HP19) [unverified]",
          "max": 1200.0,
          "min": 0.0,
          "query": "local:06",
          "target": 24,
          "unit": "mA"
        }
      ]
    },
    {
      "id": "zf_6hp19_egs",
      "label": "ZF 6HP19 / 6HP21 Automatic (EGS 0x18 — E9x / E60 / E85 LCI) [community]",
      "param": [
        {
          "decode": "u16_quarter",
          "id": "rpm",
          "label": "Engine speed (DME)",
          "max": 7500.0,
          "min": 0.0,
          "query": "obd:0C",
          "target": 18,
          "unit": "rpm"
        },
        {
          "decode": "temp_u8",
          "id": "coolant",
          "label": "Coolant temp (DME)",
          "max": 150.0,
          "min": -40.0,
          "query": "obd:05",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "percent_a",
          "id": "load",
          "label": "Engine load (DME)",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:04",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "percent_a",
          "id": "throttle",
          "label": "Throttle position (DME)",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:11",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "u8",
          "id": "speed",
          "label": "Vehicle speed",
          "max": 300.0,
          "min": 0.0,
          "query": "obd:0D",
          "target": 18,
          "unit": "km/h"
        },
        {
          "decode": "u16_milli",
          "id": "volt",
          "label": "Module voltage",
          "max": 16.0,
          "min": 8.0,
          "query": "obd:42",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "temp_u8",
          "id": "egs6_atf_temp",
          "label": "ATF oil temp (6HP) [unverified]",
          "max": 150.0,
          "min": -40.0,
          "query": "local:01",
          "target": 24,
          "unit": "°C"
        },
        {
          "decode": "u8_enum",
          "id": "egs6_gear",
          "label": "Engaged gear (6HP) [unverified]",
          "max": 15.0,
          "min": 0.0,
          "query": "local:02",
          "target": 24,
          "unit": ""
        },
        {
          "decode": "u16",
          "id": "egs6_turbine_rpm",
          "label": "Turbine input speed (6HP) [unverified]",
          "max": 7500.0,
          "min": 0.0,
          "query": "local:03",
          "target": 24,
          "unit": "rpm"
        },
        {
          "decode": "u16",
          "id": "egs6_output_rpm",
          "label": "Output shaft speed (6HP) [unverified]",
          "max": 7500.0,
          "min": 0.0,
          "query": "local:04",
          "target": 24,
          "unit": "rpm"
        },
        {
          "decode": "u8_enum",
          "id": "egs6_tcc_state",
          "label": "Torque converter lock-up (6HP) [unverified]",
          "max": 2.0,
          "min": 0.0,
          "query": "local:05",
          "target": 24,
          "unit": ""
        }
      ]
    },
    {
      "id": "zf_8hp_egs",
      "label": "ZF 8HP45 / 8HP50 / 8HP70 Automatic (EGS 0x18 — F/G-Series) [community]",
      "param": [
        {
          "decode": "u16_quarter",
          "id": "rpm",
          "label": "Engine speed (DME)",
          "max": 7500.0,
          "min": 0.0,
          "query": "obd:0C",
          "target": 18,
          "unit": "rpm"
        },
        {
          "decode": "temp_u8",
          "id": "coolant",
          "label": "Coolant temp (DME)",
          "max": 150.0,
          "min": -40.0,
          "query": "obd:05",
          "target": 18,
          "unit": "°C"
        },
        {
          "decode": "percent_a",
          "id": "load",
          "label": "Engine load (DME)",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:04",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "percent_a",
          "id": "throttle",
          "label": "Throttle position (DME)",
          "max": 100.0,
          "min": 0.0,
          "query": "obd:11",
          "target": 18,
          "unit": "%"
        },
        {
          "decode": "u8",
          "id": "speed",
          "label": "Vehicle speed",
          "max": 300.0,
          "min": 0.0,
          "query": "obd:0D",
          "target": 18,
          "unit": "km/h"
        },
        {
          "decode": "u16_milli",
          "id": "volt",
          "label": "Module voltage",
          "max": 16.0,
          "min": 8.0,
          "query": "obd:42",
          "target": 18,
          "unit": "V"
        },
        {
          "decode": "temp_u8",
          "id": "egs8_atf_temp",
          "label": "ATF oil temp (8HP) [unverified]",
          "max": 150.0,
          "min": -40.0,
          "query": "did:4310",
          "target": 24,
          "unit": "°C"
        },
        {
          "decode": "u8_enum",
          "id": "egs8_gear",
          "label": "Engaged gear (8HP) [unverified]",
          "max": 15.0,
          "min": 0.0,
          "query": "did:4311",
          "target": 24,
          "unit": ""
        },
        {
          "decode": "u16",
          "id": "egs8_turbine_rpm",
          "label": "Turbine input speed (8HP) [unverified]",
          "max": 7500.0,
          "min": 0.0,
          "query": "did:4312",
          "target": 24,
          "unit": "rpm"
        },
        {
          "decode": "u16",
          "id": "egs8_output_rpm",
          "label": "Output shaft speed (8HP) [unverified]",
          "max": 7500.0,
          "min": 0.0,
          "query": "did:4313",
          "target": 24,
          "unit": "rpm"
        },
        {
          "decode": "u8_enum",
          "id": "egs8_tcc_state",
          "label": "Torque converter lock-up (8HP) [unverified]",
          "max": 2.0,
          "min": 0.0,
          "query": "did:4314",
          "target": 24,
          "unit": ""
        }
      ]
    }
  ],
  "source": "community/profiles/*.toml"
};
