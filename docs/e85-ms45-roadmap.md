# E85 BMW Z4 (M54 / Siemens MS45) Tuning Suite Roadmap

Backlog and milestone plan for turning this fork (`wildgatto/beemuu`, branch `feat/e85-m54-ms45`) into a complete diagnostics, datalogging, calibration editing, and flashing suite for a **2005 BMW Z4 (E85 Roadster, 2.5i M54B25 / M54B30, Automatic ZF 5HP19, Siemens MS45.0 / MS45.1 over K-Line)**.

Items tagged **`[offline-ready]`** can be implemented and unit-tested without connecting to the vehicle.

> **Status:** **100% of `[offline-ready]` milestones (M1–M8 #1–#5) are complete and pushed.** All remaining unchecked items below are strictly **hardware-gated** and require either a read-only live K+DCAN session on the 2005 Z4 or a spare bench MS45.0 DME + 12 V harness.

---

## Completed

### Milestone 1: E85 Diagnostics & Baseline Live Data
- [x] Add 2003–2005 E85 Z4 M54 US/EU VIN prefixes (`4USBT3`, `4USBT5`, `WBABT3`, `WBABT5`) in `community/vehicle_db.toml`.
- [x] Add baseline 12-channel SAE J1979 OBD-II Mode 01 profile (`community/profiles/m54_ms45.toml`) targeting DME `0x12`.
- [x] Regenerate `src/js/signal_index.json` / `src/js/signal_index_data.js` and add VIN lookup test in `src/js/test/vehicle_db.test.cjs`.

### Milestone 2: Tuning Decoders, KWP Flash Primitives & Self-Contained Packages
- [x] Add `FuelTrimU8` (`fuel_trim_u8`) and `TimingU8` (`timing_u8`) decoders in `src-tauri/src/data/live.rs` and expand `community/profiles/m54_ms45.toml` to 17 channels (STFT/LTFT Banks 1–2 + ignition timing advance).
- [x] Handle KWP/UDS `NRC 0x78` (`ResponsePending`) and expand K-Line frame buffer to 264 bytes in `src-tauri/src/transport/kdcan.rs`.
- [x] Add unit-tested KWP2000 flash primitives (`read_memory` `0x23`, `request_download` `0x34`, `transfer_data` `0x36`, `request_transfer_exit` `0x37`, `ecu_reset` `0x11`, and `check_flash_voltage` pre-flash gate) in `src-tauri/src/protocol/mod.rs`.
- [x] Bundle `community/` into Tauri Linux packages (`src-tauri/tauri.conf.json`), resolve `/usr/lib/BeeEmUu/community` in `src-tauri/src/community.rs`, and fix missing `max = 100.0` parse warning in `community/profiles.toml`.

### Milestone 3: Preflight, DME Fingerprinting, Read-Only Dump, Vault & SecurityAccess (Complete)
- [x] **Linux K+DCAN Preflight Check** `[offline-ready]` — `kdcan_preflight` verifies `/sys/bus/usb-serial/devices/ttyUSB*/latency_timer == 1` and `dialout` group membership on Linux, warning with exact fix commands if FTDI latency is still at `16 ms`.
- [x] **DME Fingerprinting & Calibration ID** `[offline-ready]` — Read-only KWP2000 `0x1A` (`0x80`/`0x86`/`0x87`–`0x89`/`0x90`) fingerprinting in `src-tauri/src/protocol/fingerprint.rs` + `read_dme_fingerprint` command + `Identify DME (Read-Only)` UI in `Calibration Maps`: reads ZB/HW/SW/Siemens `5WK` IDs, VIN & UIF programming history, auto-detects MS45.0 (narrowband) vs. MS45.1 (wideband) vs. MS43, and flags VIN/variant mismatches.
- [x] **MS45 `0x27` Security Access (Seed/Key Plumbing)** `[offline-ready]` — Modular `request_seed`, `send_key`, `unlock_with_fn`, `unlock_with_session`, MS45 session/level constants (`ms45` submodule), generic parameterized `algo` templates (`lfsr_u32`, `static_vectors`), and read-only `request_security_seed` Tauri command in `src-tauri/src/protocol/security.rs` (proprietary OEM key algorithms remain user-supplied via `SecurityRegistry`).
- [x] **Read-Only Partial (128 KB) & Full (1 MB) Flash Dump + Immutable Vault** `[offline-ready]` — Chunked KWP `0x23` reader (`protocol::read_memory_range_with_progress`), pure-Rust SHA-256 immutable vault (`src-tauri/src/protocol/backup.rs` writing read-only `.bin` + `.json` to `~/beeemuu-exports/flash-vault`), async Tauri commands (`dump_ecu_memory`, `list_flash_backups`, `verify_flash_backup`), and Backup Vault & Preflight UI panel in `Calibration Maps`.

### Milestone 4 (Completed Offline Portions): Log Viewer, WOT Tracker & Native RAM Engine
- [x] **CSV / Datazap Export & In-App Log Viewer** `[offline-ready]` — `src/js/log_analyzer.js` inside `#view-logging`: CSV/Datazap parser & exporter, multi-axis Canvas chart, RPM×Load heatmap, and built-in `Load Z4 WOT Demo`.
- [x] **WOT Pull & Virtual Dyno Tracker** `[offline-ready]` — Auto-detects repeatable WOT pulls with interpolated `2500 -> 6000 RPM` benchmark times and pull-over-pull deltas.
- [x] **Native MS45 KWP `0x23` RAM-Logging Engine (Offline Core)** `[offline-ready]` — Burst-coalesced read-only `readMemoryByAddress` poller, declarative JSON `RamLogProfile`, 8 binary decoders (`U8`/`I8`/`U16Be`/`I16Be`/`U16Le`/`I16Le`/`U32Be`/`BoolBit`), 10-channel demo profile, Datazap CSV formatters, and `poll_ms45_ram_once` command in `src-tauri/src/protocol/ms45_ram.rs`.

### Milestone 5: Map Editing, XDF Support & Tune Management (Complete)
- [x] **TunerPro `.xdf` Parser** `[offline-ready]` — Zero-dependency, CSP-safe `src/js/xdf_parser.js` parsing ms4x.net MS45.0/MS45.1 `.xdf` files (constants, flags, 2D/3D tables, math evaluator/inverter).
- [x] **2D/3D Table & Scalar Editor** `[offline-ready]` — `Calibration Maps` tab (`#view-maps`, `src/js/maps_ui.js`) with 2D heatmap grid, pure-Canvas 3D isometric surface view, scalar/flag editors, and built-in `Load MS45 Demo`.
- [x] **Tune Diff & Version Manager** `[offline-ready]` — Side-by-side Tune Diff vs. Stock, one-click Revert All, and Export Tuned `.bin`.

### Milestone 6 (Completed Offline Portions): Safety Interlocks, Checksum Engine, Gated Flash State Machine & Audit UI
- [x] **Pre-Flash Safety Interlocks** `[offline-ready]` — Hard-gated read-only evaluator in `src-tauri/src/protocol/safety.rs` (`pre_flash_safety_check` Tauri command + `Calibration Maps` UI checklist): verifies K-Line link stability (3 consecutive probes), battery voltage >= 12.5 V, engine off (`RPM == 0`), DME variant match (`MS45.0` vs `MS45.1`), re-hashed immutable read-only stock backup on disk, and two-step confirmation phrase.
- [x] **MS45 Checksum & Signature Engine (Offline Core)** `[offline-ready]` — Pure-Rust parameterized CRC-16, CRC-32 (`ISO-HDLC` / `MPEG-2`), and big/little-endian 16/32-bit word sum engine with declarative JSON `ChecksumLayout` profiles, `skip_ranges` exclusion, read-only signature slot inspection, and `flash_approved` safety gating in `src-tauri/src/protocol/checksum.rs` (`verify_bin_checksums` & `recalculate_bin_checksums` commands).
- [x] **Post-Flash Adaptation Reset & Audit Log + Calibration Maps UI** `[offline-ready]` — Append-only JSONL flash ledger (`~/beeemuu-exports/flash-vault/flash-audit.jsonl`), dry-run-by-default post-flash DTC/adaptation reset orchestrator (`src-tauri/src/protocol/audit.rs`), and read-only Checksum Verification & Flash Audit Log controls inside `Calibration Maps` (`src/index.html`, `src/js/maps_ui.js`).
- [x] **Hard-Gated MS45 Partial/Full Flash Orchestrator (Offline Core)** `[offline-ready]` — Complete `0x10 85` -> `0x27` -> `0x34` (block-size negotiation) -> chunked `0x36` (with retries & progress) -> `0x37` -> `0x11` -> post-flash audit state machine in `src-tauri/src/protocol/flash.rs` (`dry_run: true` default, blocked unless `flash_approved && ready_to_flash`, intentionally not exposed as a live UI write command until bench-tested).

### Milestone 7 (Completed Offline Portions): UI Themes, Multi-Distro Build Matrix, Simulator & E85 Scaffolding
- [x] **UI Themes & High-Contrast Linux/WebKitGTK Readability** `[offline-ready]` — Fixed WebKitGTK `<select>` contrast and added 4 persisted themes (`Light`, `Dark`, `High Contrast`, `BMW Amber`).
- [x] **Multi-Distro Build Matrix** `[offline-ready]` — Unified `scripts/build-packages.sh` (native host `.deb`, `.rpm`, `.AppImage` + rootless Podman `runc` Arch/CachyOS `.pkg.tar.zst` via `Dockerfile.arch-pkg`/`PKGBUILD.arch`, plus optional `--fedora-container` via `scripts/build-fedora-rpm.sh`).
- [x] **Offline MS45 Simulator Fixtures** `[offline-ready]` — Stateful 2005 Z4 2.5i MS45.0 virtual DME (`Ms45SimTransport`) and deterministic JSON K-Line session replay (`SessionFixture` / `ReplayTransport`) in `src-tauri/src/protocol/ms45_sim.rs`.
- [x] **E85 Z4 Module Directory & Service-Function Scaffolding** `[offline-ready]` — 13 E85 K-Line/K-Bus modules (`GM5`, `DME`, `EGS`, `DSC`, `EPS`, `EWS`, `CID`, `IHKA`, `PDC`, `RAD`, `KOMBI`, `CVM`, `MRS`) and 8 `[UNVERIFIED]` service-function descriptors in `src-tauri/src/data/e85.rs` (`list_e85_modules`, `list_e85_service_functions`).

---

## Remaining Backlog

### Hardware-Gated Validation (Requires Live Z4 or Spare Bench MS45.0 DME)
> **Hardware prerequisite:** Before testing any live writes on the car, acquire a spare used MS45.0 DME and a 12 V bench harness to validate flashing and recovery risk-free on a desk.

- [ ] **Live Z4 OSID RAM Address Verification (M4)** — Dump stock 2005 Z4 MS45.0 binary (read-only), identify exact OSID (e.g., `4560BN00` / `4560BO00`), and populate verified A2L RAM addresses for per-cylinder knock retard, VANOS intake/exhaust actual vs. target, DISA state, lambda integrators, and injector pulse width.
- [ ] **Bench DME Flash, OSID Checksum/RSA Layout & Recovery Validation (M6)** — Verify exact OSID CRC-32 + monitoring checksum + RSA handling against a spare bench MS45.0 DME, test `Partial128k` / `Full1m` writes via `protocol::flash`, and only then enable the guarded write button in the UI.
- [ ] **Live E85 Module Scan & Service-Function Verification (M7)** — Confirm K-Bus module responses (`GM5`, `EWS3`, `CVM IV`, `EPS`, `DSC`, `EGS`) and validate real `0x31` routine IDs before flipping `verified: true`.

### Milestone 8: MS45 Ecosystem Interop, M54 Health Diagnostics & EGS 5HP19 Support
- [x] **MS45 Binary Format Normalizer (`1024 KB` Full ↔ `116 KB` MS4X Partial ↔ `128 KB` Partial)** `[offline-ready]` — Automatically detect OSID (`4560BN00`, `4560BO00`, `4570LO00`), byte-swap status, and calibration slice (`0x40000–0x5CFFF` = 116 KB vs. 128 KB padded), and auto-align XDF base offsets so community MS45 definitions never suffer off-by-offset corruption.
- [x] **BMW SP-Daten `.0PA` / `.0DA` to Flat `.bin` Converter** `[offline-ready]` — Pure-Rust parser turning factory BMW SP-Daten `.0DA` (calibration) and `.0PA` (program) Intel-HEX/assembly files into verified flat stock reference `.bin` images for stock comparison and bench DME recovery.
- [x] **RomRaider XML Definition Importer** `[offline-ready]` — Zero-dependency, CSP-safe parser for `pazi88/Siemens_ms45_RR-definitions` RomRaider XML files alongside `xdf_parser.js`, immediately unlocking open-source MS45.0 (`4560BN00` / `4560BO00`) map definitions in `Calibration Maps`.
- [x] **E85 Chassis & Native RAM-Logger UI Panel** `[offline-ready]` — Wire `list_e85_modules`, `list_e85_service_functions`, and `poll_ms45_ram_once` into the desktop UI with a continuous CSV/Datazap RAM-log recorder and automatic rev-limit safety warning for automatic-transmission (EGS) vehicles.
- [x] **ZF 5HP19 Automatic Transmission (EGS `0x18`) Profile & DTC Pack** `[offline-ready]` — Dedicated EGS live-data profile (ATF temperature, turbine/input vs. output speed, gear, torque-converter clutch slip RPM, pressure-control solenoids) and 5HP19 BMW fault-code reference (`FC048/P0741` TCC slip, `FC065` gear monitoring, pressure-regulator faults) tailored to the 2.5i Automatic.
- [x] **INPA-Style M54 Guided Health Diagnostics (UI + Demo + Live RAM Scaffold)** `[offline-ready]` — 6-cylinder rough-running smoothness SVG bar chart, Double-VANOS target vs. actual, DISA flap state, and map-controlled thermostat monitor (live OSID RAM address verification tracked under Hardware-Gated Validation).

---

### Milestone 9: Pro-Tier Parity Backlog (vs. MHD, bootmod3, WinOLS, TunerPro RT, xHP & ISTA)
Competitive gaps identified against top-tier commercial/pro BMW suites:

- [x] **MS45.0 3-Chip DME Clone Vault, Compatibility Gate & EWS3 Rolling-Code Sync (Offline + Simulator)** `[offline-ready]` — Verifies 448 KB MPC555 + 1 MB Am29BL802C + 1 KB EEPROM SHA-256 bundles, blocks MS45.0 vs. MS45.1 hardware/byte-swap mismatches, embeds the X60001 bench pinout & swap checklist, and provides a safety-gated KWP2000 `0x31` EWS3–DME rolling-code alignment flow (live-car routine ID verification tracked under Hardware-Gated Validation).
- [x] **OSID-Verified Binary Patcher (Strict Pre-Byte Match + Auto-Backup + Revert)** `[offline-ready]` — Fail-closed JSON patch engine (`protocol::bin_patcher`) for user-supplied ECU binary patches: enforces OSID, file size, non-byte-swapped layout, non-overlapping hunks, and 100% pre-byte match before writing, automatically creates + verifies a SHA-256 `.bak` stock backup, and supports strict 1-click revert.
- [x] **Pro 2D/3D Table Editing Tools (WinOLS / TunerPro RT)** `[offline-ready]` — Multi-cell drag selection, 1D/2D bilinear interpolation, 3D surface smoothing, bulk math (`+X`, `*X%`, `=X`), 50-step Undo/Redo stack, and Excel/CSV table clipboard copy-paste.
- [x] **Log-to-Map Hit Tracing & Trim/Knock Overlay (TunerPro RT / WinOLS)** `[offline-ready]` — Replay imported CSV/Datazap logs (or live RAM streams) onto 2D Calibration Maps to highlight visited RPM×Load cells with hit count, average STFT/LTFT/AFR error, and knock-retard markers.
- [x] **ASAP2 `.a2l` / DAMOS Map-Pack Importer (WinOLS)** `[offline-ready]` — Parse standard `.a2l` (`CHARACTERISTIC`, `AXIS_PTS`, `COMPU_METHOD`) definition files natively alongside TunerPro `.xdf` and RomRaider `.xml`.
- [x] **Versioned Tune Projects, Revision Comments & Reusable Change Scripts (WinOLS / bootmod3)** `[offline-ready]` — Store stock `.bin` + unlimited commented revisions in one project file, diff any two revisions, and export reusable calibration delta scripts across matching OSIDs.
- [x] **Configurable Live Gauge Dashboard & Audible/Visual Alerts (MHD / bootmod3)** `[offline-ready]` — Full-screen customizable dial/bar gauge dashboard (boost, wideband AFR, oil/coolant temp, timing, knock) with user-configurable warning thresholds.
- [x] **Transmission (TCU/EGS) Shift-Map & Torque-Limit Visualizer (xHP Flashtool)** `[offline-ready]` — Interactive RPM vs. Throttle % upshift/downshift curve editor, torque-limit-per-gear table view, and line-pressure helper for ZF `5HP19`/`6HP`/`8HP` EGS `.bin`/`.xdf` files (live TCU flashing remains hardware-gated).
- [ ] **External Wideband O2 Serial/USB Bridge (Innovate / AEM / 14Point7)** `[hardware-gated]` — Stream live external wideband AFR over USB-serial directly into BeeEmUu Live Data, Gauges, and Datazap logs alongside K-Line/ENET DME channels (mandatory for boosted MS45.0/MS43 tuning).
- [ ] **Bi-Directional Component Activation / Actuator Tests (INPA / ISTA)** `[hardware-gated]` — Confirmation-gated KWP/UDS `0x30`/`0x31` output tests (fuel pump prime, cooling fan PWM, VANOS solenoid test, DISA flap actuation, individual injector/coil cut).
- [ ] **Chassis Module Coding & Backup (NCS Expert / BimmerCode)** `[hardware-gated]` — Read, auto-backup (`.TRC`), and safely edit body-module coding parameters (`GM5`, `KOMBI`, `LSZ`, `IHKA`, `CVM` one-touch convertible top) with rollback protection.

---

- [x] **ISTA+ Parity Update (`ISTA+ Workshop` Sidebar Tab + Persistent `KL30/KL15` Top Bar)** `[offline-ready]` — Interactive 13-ECU E85 bus topology SVG tree with pre/post DTC-clear diff, offline E85/M54/ZF 5HP19 workshop reference (`AZD` torques, `SBT` fluids, fuses, `PIB` pinouts, `ABL` guided test plans), E85 `.TRC`/`.MAN` body-module coding studio + BMW VO/FA decoder, and always-visible top-bar `KL30`/`KL15` voltage pill.
## Safe Testing & Zero-Brick Strategy

1. **Offline Testing (Zero Hardware):** Use built-in `Simulator` mode, `Calibration Maps -> Load MS45 Demo`, `Logging -> Load Z4 WOT Demo`, `cargo test`, and `npm run test:js`.
2. **Read-Only Live Z4 Testing (Zero Brick Risk):** Everything currently wired into the UI is strictly **read-only** (`kdcan_preflight`, OBD-II live data, DTC/VIN/DME identification, KWP `0x23` memory dumps to the immutable vault, pre-flash safety checks, checksum verification, and dry-run audit logging). No flash-erase or write commands are exposed in the UI yet. Keep a battery charger/tender on the car during longer dumps so voltage stays stable.
3. **Bench DME Testing (Required Before Any Live Car Writes):** Buy a spare used MS45.0 DME + 12 V regulated power supply (13.0–13.8 V, >= 3 A) + OBD-II breakout harness (power, ground, ignition `+15`, K-Line). Validate Milestone 6 checksums, RSA handling, partial flash, and recovery flows on the bench DME while the car's original DME stays untouched.
4. **BDM Full-Clone Recovery Net (Optional):** MS45 exposes MPC555/556 BDM pads on the PCB; a BDM100/KTAG reader can clone and restore the entire flash even if a test write corrupts the bootloader.
