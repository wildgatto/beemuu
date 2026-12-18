# BeeEmUu Usage Guide — 2005 BMW Z4 (E85 / M54 / Siemens MS45.0 & ZF 5HP19)

Practical walkthrough for using this fork (`wildgatto/beemuu`, branch `feat/e85-m54-ms45`) safely across **offline demo mode**, **read-only live Z4 sessions**, and **future spare-bench DME testing**.

**Safety posture & write-control inventory:**
- **Zero flash/calibration write UI:** No flash-erase, KWP `0x34`/`0x36`/`0x37` write, or coding-write buttons exist in the desktop UI. All E85/MS45 tools (`Calibration Maps`, `Identify DME`, `Read-Only Dump to Vault`, `Verify Checksums`, `Dry-Run Post-Flash Reset`, `Poll MS45 RAM`) are strictly **read-only**.
- **Confirmation-gated upstream diagnostic actions:** The only bus-mutating or session-changing controls in the app are upstream BeeEmUu's **Clear fault memory** (`Vehicle Test`), **Service Functions → Run** (which adds an explicit `UNVERIFIED routine` + high-risk hardware warning), **Diagnostics → Set session** (warns on Extended `0x03` and Programming `0x02`), and **Diagnostics → Security access (unlock)** (warns about `0x27` lockout timers). Every one requires explicit confirmation before transmitting.

---

## 1. Quick Start — Try Everything Offline (No Car or Cable)

You can exercise the entire UI on your desk using built-in demo data:

1. **Calibration Maps tab** → click **`Load MS45 Demo`** to load a synthetic MS45 definition + binary with editable 2D/3D tables, scalars, flags, and live stock-vs-tuned diffing.
2. **Logging tab** → click **`Load Z4 WOT Demo`** to inspect a sample WOT pull in the multi-axis chart, RPM×Load heatmap, and `2500 → 6000 RPM` Virtual Dyno tracker.
3. **Simulator mode** (top connection selector) → connect to the built-in virtual BMW simulator to explore **Vehicle Test**, **Live Data**, **Vehicle Info**, and **Snapshots** without hardware.
4. **UI Themes** → switch between `Light`, `Dark`, `High Contrast`, and `BMW Amber` in the header/settings selector (persisted across restarts).

---

## 2. Linux K+DCAN Cable Setup (E85 Z4 Double K-Line)

2003–2005 E85 Z4 models use **double K-Line** (ISO 14230-2 fast-init, `10400 baud`) rather than D-CAN:
- **Pin 7:** Powertrain K-Line (`0x12` DME, `0x18` EGS, `0x29` DSC, `0x30` EPS)
- **Pin 8:** Body K-Bus (`0x00` GM5, `0x44` EWS3, `0x5B` IHKA, `0x80` KOMBI, `0x9C` CVM IV, `0xA4` MRS/SIM)

### Required Hardware & OS Settings
1. Use an FTDI-based **K+DCAN cable with pins 7 & 8 bridged** (or set the cable's physical switch to the K-Line / pins 7+8 position).
2. Add your Linux user to the serial group (log out and back in once):
   ```bash
   sudo usermod -aG dialout "$USER"
   ```
3. Set the FTDI USB-serial latency timer to **`1 ms`** (default `16 ms` causes KWP2000 timeouts):
   ```bash
   echo 1 | sudo tee /sys/bus/usb-serial/devices/ttyUSB0/latency_timer
   ```
4. Verify in-app: open **Calibration Maps** → **K+DCAN Preflight & Immutable Stock Backup Vault**, confirm the serial port (default `/dev/ttyUSB0`), and click **`Check Cable`**. The check verifies both `latency_timer == 1` and `dialout` access.

---

## 3. Read-Only Live Z4 Session (Safe on the Car)

Before connecting to the car for longer reads, attach a battery maintainer/charger so system voltage stays steady (`>= 12.5 V`). Turn the ignition to **ON (Position 2), engine OFF** for identification and memory dumps.

### A. Connection, Fault Scan & Live Data
1. Select your K+DCAN serial port (e.g., `/dev/ttyUSB0`) and click **Connect**.
2. **Vehicle Test**: Scan modules and inspect fault memory. This fork includes **`community/dtc/zf_5hp19_egs.toml`**, which automatically adds 21 curated **ZF 5HP19** transmission fault descriptions (such as `FC048`/`P0741` torque converter lock-up slip, `FC065` fail-safe gear monitoring, `P0731–P0735` gear ratio faults, speed sensors, and EDS pressure solenoids).
3. **Live Data**: Select either of the E85-specific profiles:
   - **`M54 2.5/3.0 NA I6 (MS45.0/MS45.1) [community]`** (`m54_ms45`): 17 SAE J1979 OBD-II PIDs including MAF (`g/s`), STFT/LTFT Banks 1–2, and ignition timing advance.
   - **`ZF 5HP19 Automatic (EGS 0x18 — E85 Z4 / E46) [community]`** (`zf_5hp19_egs`): Pairs verified DME powertrain signals with `[unverified]` EGS `0x18` KWP2000 local-ID scaffolding (ATF oil temp, engaged gear, turbine/output RPM, TCC lock-up, EDS1 pressure). Note: ZF 5HP19 ATF fluid-level checks are performed at **30–50 °C** idling in Park/Neutral.

### B. Identify Your DME (MS45.0 vs. MS45.1)
In **Calibration Maps** → **K+DCAN Preflight & Immutable Stock Backup Vault**:
1. Click **`Identify DME (Read-Only)`**.
2. This performs read-only KWP `0x1A` queries (`0x80`/`0x86`/`0x87`–`0x89`/`0x90`) to report:
   - DME variant (`MS45.0` narrowband vs. `MS45.1` wideband vs. `MS43`)
   - Hardware, software, ZB, and Siemens `5WK` IDs
   - VIN & UIF programming history (plus any VIN/variant mismatch warnings)

### C. Capture an Immutable Stock Backup
1. Choose a preset from the dropdown:
   - **`Quick Read-Only Probe (256 B @ 0x080000)`** — recommended first smoke test.
   - **`MS45 Partial Calibration (128 KB @ 0x080000)`** — calibration parameter region.
   - **`MS45 Full Flash (1 MB @ 0x000000)`** — full external flash image (keep battery tender connected).
2. Click **`Read-Only Dump to Vault`**.
3. Backups are saved read-only with SHA-256 JSON manifests under **`~/beeemuu-exports/flash-vault/`**. Use **`Refresh Vault`** to inspect and re-verify saved backups.

### D. E85 Module Directory & Native MS45 RAM Logger
In the same panel under **Calibration Maps**:
- Click **`E85 Z4 Modules & Routines`** to inspect all 13 E85 K-Line/K-Bus module addresses and the 8 `[UNVERIFIED]` service-function descriptors.
- Use **`Poll MS45 RAM Once`** for a single coalesced KWP `0x23` snapshot, or **`Start RAM Log (5 Hz)`** to stream continuously into the in-memory log buffer.
- Click **`Export Datazap CSV`** to download a relative-time CSV (`Time (s)` + `<Label> (<Unit>)`) compatible with Datazap and the in-app **Logging** viewer.
- Click **`Clear Log`** to stop streaming and reset the buffer.

---

## 4. Calibration Maps & Tune Diff

Open the **Calibration Maps** tab to inspect and edit binaries offline:

1. **Load a definition:** Click **`Load .xdf / .xml`**. BeeEmUu auto-detects:
   - **TunerPro `.xdf`** (e.g., MS4X Wiki MS45.0 / MS45.1 definitions)
   - **RomRaider `.xml`** (e.g., `pazi88/Siemens_ms45_RR-definitions`, with full `<rom base="...">` inheritance and automatic OSID matching against a loaded binary)
2. **Load binaries:** Click **`Load Stock .bin`** (and optionally **`Load Tuned .bin`**).
3. **Inspect & edit:**
   - Filter by category or search box in the left sidebar.
   - Edit cells in the **2D color-coded heatmap** or inspect shape in the **3D isometric surface view**.
   - Adjust scalars and bitmask flags directly.
4. **ZF 5HP19 Automatic Safety Guard:** If a loaded rev-limiter scalar is set above **`6,500 RPM`**, a warning banner appears above the E85 controls reminding you not to raise the MS45 rev limit without matching EGS (`0x18`) shift-point calibration.
5. **Review & export:** Check every changed cell/value in **Tune Diff vs Stock**, click **`Revert All`** to discard edits, or click **`Export Tuned .bin`** to save your modified copy locally.

---

## 5. Safety Checks, Checksums, Audit Log & Backend Utilities

In **Calibration Maps**:
- **`Run Pre-Flash Safety Check`**: Evaluates 6 blocking interlocks (link stability, battery voltage `>= 12.5 V`, engine off `RPM == 0`, DME variant match, verified immutable stock backup, and confirmation phrase).
- **`Verify Checksums`**: Enter a local `.bin` path and run read-only CRC-16 / CRC-32 / word-sum and signature-slot inspection.
- **`Refresh Flash Audit Log`**: Displays the append-only JSONL ledger at `~/beeemuu-exports/flash-vault/flash-audit.jsonl`.
- **`Dry-Run Post-Flash Reset`**: Simulates post-flash DTC/adaptation reset steps with **zero bus writes**.

Additional offline Rust backend commands available for tooling/UI integration (in `src-tauri/src/protocol/`):
- **`inspect_ms45_bin_file`**: Detects `1024 KB` full, `116 KB` MS4X partial, and `128 KB` partial sizes, OSID, `MS45.0`/`MS45.1` variant, `5WK` ID, and 16-bit BDM byte-swaps.
- **`inspect_spdaten_file` / `convert_spdaten_to_bin`**: Parses BMW SP-Daten `.0PA` / `.0DA` Intel-HEX files (including `$REFERENZ`, `;$CVN`, `$SIGNATUR`, and custom record type `0x10`) and converts/merges them into `0xFF`-filled flat `.bin` reference images (`ms45_full_1024k`, `ms45_partial_116k`, `ms45_partial_128k`, or `raw_span`).

---

## 6. Building Linux Packages

From the repo root on Linux:

```bash
# Native host package (.deb / .rpm / .AppImage depending on host)
./scripts/build-packages.sh

# Include rootless Podman Arch / CachyOS (.pkg.tar.zst) build
./scripts/build-packages.sh --arch-container

# Optional Fedora RPM container build
./scripts/build-fedora-rpm.sh
```

Packaged builds automatically bundle `community/` under `/usr/lib/BeeEmUu/community`, so the M54/MS45 and ZF 5HP19 profiles and DTC pack work out of the box without running from the source checkout.

---

## 7. Quick Troubleshooting

| Symptom | Likely Cause | Fix |
|---------|-------------|-----|
| `Check Cable` warns latency is `16 ms` | Default FTDI Linux timer | Run `echo 1 \| sudo tee /sys/bus/usb-serial/devices/ttyUSB0/latency_timer` |
| Permission denied on `/dev/ttyUSB0` | User not in `dialout` group | Run `sudo usermod -aG dialout "$USER"` and log back in |
| DME responds, body modules (`GM5`, `CVM`) don't | Pin 8 not bridged | Bridge pins 7 & 8 or flip the K+DCAN switch to K-Line mode |
| `NRC 0x11` / `NRC 0x12` on `oil` (`obd:5C`) | MS45.0 OSID doesn't expose PID `0x5C` | Ignore/remove `oil` or use Parameter Explorer for KWP local IDs |
| Calibration tables look scrambled | Wrong binary size or BDM byte-swap | Run `inspect_ms45_bin_file` to verify `1024 KB` vs. `116 KB` vs. `128 KB` and swap state |
| `5HP19` rev-limit warning banner appears | Rev limit scalar `> 6,500 RPM` | Keep `<= 6,500 RPM` unless EGS (`0x18`) shift points are recalibrated to match |

For milestone tracking and bench DME prerequisites before any future live flashing, see [`docs/e85-ms45-roadmap.md`](e85-ms45-roadmap.md).
