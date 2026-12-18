# E85 BMW Z4 (M54 / Siemens MS45) Tuning Suite Roadmap

Backlog and milestone plan for turning this fork (`wildgatto/beemuu`, branch `feat/e85-m54-ms45`) into a complete diagnostics, datalogging, calibration editing, and flashing suite for a **2005 BMW Z4 (E85 Roadster, M54B25 / M54B30, Siemens MS45.0 / MS45.1 over K-Line)**.

Items tagged **`[offline-ready]`** can be implemented and unit-tested without connecting to the vehicle.

## Completed

### Milestone 1: E85 Diagnostics & Baseline Live Data
- [x] Add 2003–2005 E85 Z4 M54 US/EU VIN prefixes (`4USBT3`, `4USBT5`, `WBABT3`, `WBABT5`) in `community/vehicle_db.toml`.
- [x] Add baseline 12-channel SAE J1979 OBD-II Mode 01 profile (`community/profiles/m54_ms45.toml`) targeting DME `0x12`.
- [x] Regenerate `src/js/signal_index.json` / `src/js/signal_index_data.js` and add VIN lookup test in `src/js/test/vehicle_db.test.cjs`.

### Milestone 2: Tuning Decoders, KWP Flash Primitives & Self-Contained RPM
- [x] Add `FuelTrimU8` (`fuel_trim_u8`) and `TimingU8` (`timing_u8`) decoders in `src-tauri/src/data/live.rs` and expand `community/profiles/m54_ms45.toml` to 17 channels (STFT/LTFT Banks 1–2 + ignition timing advance).
- [x] Handle KWP/UDS `NRC 0x78` (`ResponsePending`) and expand K-Line frame buffer to 264 bytes in `src-tauri/src/transport/kdcan.rs`.
- [x] Add unit-tested KWP2000 flash primitives (`read_memory` `0x23`, `request_download` `0x34`, `transfer_data` `0x36`, `request_transfer_exit` `0x37`, `ecu_reset` `0x11`, and `check_flash_voltage` pre-flash gate) in `src-tauri/src/protocol/mod.rs`.
- [x] Bundle `community/` into Tauri Linux `.rpm` builds (`src-tauri/tauri.conf.json`) and resolve `/usr/lib/BeeEmUu/community` in `src-tauri/src/community.rs`.

## Backlog

### Milestone 3: Read-Only DME Identification & Flash Backup (Zero Brick Risk)
- [ ] **DME Fingerprinting & Calibration ID** — Read ZB number, hardware/software version, VIN/UIF history, and auto-detect MS45.0 (narrowband) vs. MS45.1 (wideband) so downstream maps and checksums never target the wrong binary layout.
- [ ] **MS45 `0x27` Security Access (Seed/Key)** `[offline-ready]` — Implement the MS45 programming-level seed/key algorithm in `src-tauri/src/protocol/security.rs` (`SecurityRegistry`) with unit tests against known seed/key vectors.
- [ ] **Read-Only Partial (128 KB) & Full Flash Dump** — Chunked KWP `0x23` reader (`protocol::read_memory_range_with_progress`) landed; next: add Tauri commands and a UI progress view using KWP `0x23` (`ReadMemoryByAddress`) to pull both the calibration region and full external/MPC flash, verify with SHA-256, and store immutable timestamped stock backups in a local vault.
- [x] **Linux K+DCAN Preflight Check** `[offline-ready]` — Check `/sys/bus/usb-serial/devices/ttyUSB*/latency_timer == 1` and `dialout` group permissions on Linux before starting long reads or logs, warning if FTDI latency is still at the default `16 ms`.

### Milestone 4: High-Speed MS45 Datalogging & Analysis
- [ ] **Native MS45 KWP/DS2 RAM Logging** — Move beyond OBD-II Mode 01 PIDs to MS45-native telemetry: per-cylinder knock retard, VANOS intake/exhaust target vs. actual angle, DISA valve state, lambda integrator / O2 voltage (or wideband AFR on MS45.1), injector pulse width/duty cycle, and pedal vs. throttle blade angle.
- [ ] **CSV / Datazap Export & In-App Log Viewer** `[offline-ready]` — Export logs in standard CSV/Datazap format and add an interactive multi-axis log viewer with RPM-vs-load heatmaps (fuel trim error and knock cells) and pull-by-pull overlays.
- [ ] **WOT Pull & Virtual Dyno Tracker** `[offline-ready]` — Auto-detect repeatable 2nd/3rd gear WOT pulls (e.g., 2,500–6,500 RPM) for consistent before/after tune comparisons.

### Milestone 5: Map Editing, XDF Support & Tune Management
- [x] **TunerPro `.xdf` Parser** `[offline-ready]` — Parse community ms4x.net MS45.0/MS45.1 `.xdf` files directly in Rust/JS instead of hardcoding map offsets per software version.
- [ ] **2D/3D Table & Scalar Editor** `[offline-ready]` — Edit fuel/MAF/lambda tables, base & VANOS-indexed ignition timing, VANOS cam targets, rev/speed limiters, pedal-to-torque (Sport button) curve, overrun/burble settings, and cold-start/SAP/readiness flags.
- [ ] **Tune Diff & Version Manager** `[offline-ready]` — Side-by-side binary/table diff against your verified stock backup, tune notes/tags, and one-click revert to stock.

### Milestone 6: Checksums, RSA Bypass & Safe Flashing (Write Path)
> **Hardware prerequisite:** Before testing live writes on the car, acquire a spare used MS45.0 DME and a basic 12 V bench harness (power supply + OBD-II breakout) to validate flashing and recovery risk-free on a desk.

- [ ] **MS45 Checksum & RSA Signature Engine** `[offline-ready]` — Recalculate MS45 program/calibration checksums and apply the MS45 RSA signature patch/bypass, unit-tested against known-good reference binaries.
- [ ] **Pre-Flash Safety Interlocks** — Hard-gate all writes behind: verified stock backup on disk, battery voltage >= 12.5 V (`check_flash_voltage`), engine off (`RPM == 0`), stable K-Line link, and an explicit two-step confirmation dialog.
- [ ] **128 KB Partial Flash & Full/Recovery Flash** — Fast calibration-only flashing via KWP `0x34`/`0x36`/`0x37` + `0x11` ECU reset, plus full-flash recovery mode (also supporting MS45.0 -> MS45.1 wideband conversion).
- [ ] **Post-Flash Adaptation Reset & Audit Log** — Automatically clear DME fuel/throttle/VANOS adaptations and DTCs after a flash, and log every write (timestamp, SHA-256, ZB, battery voltage) to a persistent audit trail.

### Milestone 7: E85 Z4 Chassis Polish & Build Automation
- [x] **UI Themes & High-Contrast Linux/WebKitGTK Readability** `[offline-ready]` — Fix Linux WebKitGTK native `<select>` dropdown contrast (white background with light-gray text in dark mode) and add selectable themes (High-Contrast Dark, Daylight/Garage Light, BMW Amber Night) for outdoor and garage legibility.
- [ ] **E85 Module & Service Functions** — Dedicated routines for E85-specific modules: EPS (electric power steering), DSC steering-angle calibration, GM5, CVM (convertible top), VANOS/throttle adaptation resets, and EWS-DME sync.
- [ ] **Fedora Container RPM Build Script** `[offline-ready]` — Add `scripts/build-fedora-rpm.sh` (Podman/Docker) so the Ubuntu build server can produce native Fedora RPMs without shared-library drift.
- [ ] **Offline MS45 Simulator Fixtures** `[offline-ready]` — Record a real Z4 K-Line session into `cargo test` fixtures so reads, logging, XDF parsing, and flash state machines stay regression-tested offline.
