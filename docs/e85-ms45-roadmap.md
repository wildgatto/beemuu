# E85 BMW Z4 (M54 / Siemens MS45) Tuning Suite Roadmap

Backlog and milestone plan for turning this fork (`wildgatto/beemuu`, branch `feat/e85-m54-ms45`) into a complete diagnostics, datalogging, calibration editing, and flashing suite for a **2005 BMW Z4 (E85 Roadster, M54B25 / M54B30, Siemens MS45.0 / MS45.1 over K-Line)**.

Items tagged **`[offline-ready]`** can be implemented and unit-tested without connecting to the vehicle.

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

### Milestone 4 (Completed Portions): Log Viewer & WOT Pull Tracker
- [x] **CSV / Datazap Export & In-App Log Viewer** `[offline-ready]` — `src/js/log_analyzer.js` inside `#view-logging`: CSV/Datazap parser & exporter, multi-axis Canvas chart, RPM×Load heatmap, and built-in `Load Z4 WOT Demo`.
- [x] **WOT Pull & Virtual Dyno Tracker** `[offline-ready]` — Auto-detects repeatable WOT pulls with interpolated `2500 -> 6000 RPM` benchmark times and pull-over-pull deltas.

### Milestone 5: Map Editing, XDF Support & Tune Management (Complete)
- [x] **TunerPro `.xdf` Parser** `[offline-ready]` — Zero-dependency, CSP-safe `src/js/xdf_parser.js` parsing ms4x.net MS45.0/MS45.1 `.xdf` files (constants, flags, 2D/3D tables, math evaluator/inverter).
- [x] **2D/3D Table & Scalar Editor** `[offline-ready]` — `Calibration Maps` tab (`#view-maps`, `src/js/maps_ui.js`) with 2D heatmap grid, pure-Canvas 3D isometric surface view, scalar/flag editors, and built-in `Load MS45 Demo`.
- [x] **Tune Diff & Version Manager** `[offline-ready]` — Side-by-side Tune Diff vs. Stock, one-click Revert All, and Export Tuned `.bin`.

### Milestone 6 (Completed Portions): Safety Interlocks, Checksum Engine & Post-Flash Audit Log
- [x] **Pre-Flash Safety Interlocks** `[offline-ready]` — Hard-gated read-only evaluator in `src-tauri/src/protocol/safety.rs` (`pre_flash_safety_check` Tauri command + `Calibration Maps` UI checklist): verifies K-Line link stability (3 consecutive probes), battery voltage >= 12.5 V, engine off (`RPM == 0`), DME variant match (`MS45.0` vs `MS45.1`), re-hashed immutable read-only stock backup on disk, and two-step confirmation phrase.
- [x] **MS45 Checksum & Signature Engine (Offline Core)** `[offline-ready]` — Pure-Rust parameterized CRC-16, CRC-32 (`ISO-HDLC` / `MPEG-2`), and big/little-endian 16/32-bit word sum engine with declarative JSON `ChecksumLayout` profiles, `skip_ranges` exclusion, read-only signature slot inspection, and `flash_approved` safety gating in `src-tauri/src/protocol/checksum.rs` (`verify_bin_checksums` & `recalculate_bin_checksums` commands).
- [x] **Post-Flash Adaptation Reset & Audit Log** `[offline-ready]` — Append-only JSONL flash ledger (`~/beeemuu-exports/flash-vault/flash-audit.jsonl`) and dry-run-by-default post-flash DTC/adaptation reset orchestrator in `src-tauri/src/protocol/audit.rs` (`list_flash_audit_log` & `run_post_flash_reset` commands).

### Milestone 7 (Completed Portions): UI Themes, Multi-Distro Build Matrix & Offline MS45 Simulator
- [x] **UI Themes & High-Contrast Linux/WebKitGTK Readability** `[offline-ready]` — Fixed WebKitGTK `<select>` contrast and added 4 persisted themes (`Light`, `Dark`, `High Contrast`, `BMW Amber`).
- [x] **Multi-Distro Build Matrix** `[offline-ready]` — Unified `scripts/build-packages.sh` (native host `.deb`, `.rpm`, `.AppImage` + rootless Podman `runc` Arch/CachyOS `.pkg.tar.zst` via `Dockerfile.arch-pkg`/`PKGBUILD.arch`, plus optional `--fedora-container` via `scripts/build-fedora-rpm.sh`).
- [x] **Offline MS45 Simulator Fixtures** `[offline-ready]` — Stateful 2005 Z4 2.5i MS45.0 virtual DME (`Ms45SimTransport`) and deterministic JSON K-Line session replay (`SessionFixture` / `ReplayTransport`) in `src-tauri/src/protocol/ms45_sim.rs` with end-to-end `cargo test` coverage across fingerprinting, chunked `0x23` dumps, SHA-256 vaulting, pre-flash interlocks, `0x27` SecurityAccess lockouts, `0x34`/`0x36`/`0x37`/`0x11` flash state machines, and post-flash audit logging.

---

## Remaining Backlog (3 Hardware-Gated Items)

### Milestone 4: Native High-Speed MS45 Datalogging
- [ ] **Native MS45 KWP/DS2 RAM Logging** — Move beyond OBD-II Mode 01 PIDs to MS45-native telemetry: per-cylinder knock retard, VANOS intake/exhaust target vs. actual angle, DISA valve state, lambda integrator / O2 voltage (or wideband AFR on MS45.1), injector pulse width/duty cycle, and pedal vs. throttle blade angle.

### Milestone 6: Checksums, RSA Bypass & Safe Flashing (Write Path)
> **Hardware prerequisite:** Before testing live writes on the car, acquire a spare used MS45.0 DME and a 12 V bench harness to validate flashing and recovery risk-free on a desk.

- [ ] **128 KB Partial Flash & Full/Recovery Flash** — Fast calibration-only flashing via KWP `0x34`/`0x36`/`0x37` + `0x11` ECU reset, plus full-flash recovery mode (also supporting MS45.0 -> MS45.1 wideband conversion).

### Milestone 7: E85 Z4 Chassis Polish & Regression Fixtures
- [ ] **E85 Module & Service Functions** — Dedicated routines for E85-specific modules: EPS (electric power steering), DSC steering-angle calibration, GM5, CVM (convertible top), VANOS/throttle adaptation resets, and EWS-DME sync.

---

## Safe Testing & Zero-Brick Strategy

1. **Offline Testing (Zero Hardware):** Use built-in `Simulator` mode, `Calibration Maps -> Load MS45 Demo`, `Logging -> Load Z4 WOT Demo`, `cargo test`, and `npm run test:js`.
2. **Read-Only Live Z4 Testing (Zero Brick Risk):** Everything currently wired into the UI is strictly **read-only** (`kdcan_preflight`, OBD-II live data, DTC/VIN/DME identification, and KWP `0x23` memory dumps to the immutable vault). No flash-erase or write commands are exposed in the UI yet. Keep a battery charger/tender on the car during longer dumps so voltage stays stable.
3. **Bench DME Testing (Required Before Any Live Car Writes):** Buy a spare used MS45.0 DME + 12 V regulated power supply (13.0–13.8 V, >= 3 A) + OBD-II breakout harness (power, ground, ignition `+15`, K-Line). Validate Milestone 6 checksums, RSA bypass, partial flash, and recovery flows on the bench DME while the car's original DME stays untouched.
4. **BDM Full-Clone Recovery Net (Optional):** MS45 exposes MPC555/556 BDM pads on the PCB; a BDM100/KTAG reader can clone and restore the entire flash even if a test write corrupts the bootloader.
