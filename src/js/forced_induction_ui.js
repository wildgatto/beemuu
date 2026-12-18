/* Forced Induction (Supercharger / Turbo) Advanced Tuning Toolkit
 * Injector scaling & duty-cycle calculator, MAF housing area rescaler,
 * boost ignition-retard / WOT Lambda planner, and hardware safety guardrails
 * (MS45.0 narrowband O2, ZF 5HP19 torque ceiling, high-CR pump-gas knock margin).
 * Strictly read-only — zero bus writes. Zero external dependencies; CSP-safe. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    const api = factory();
    root.beeemuuForcedInduction = api;
    if (typeof document !== "undefined") {
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => api.initForcedInductionUi());
      } else {
        api.initForcedInductionUi();
      }
    }
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const PRESETS = {
    m54b25_sc_7psi: {
      label: "M54B25 Centrifugal SC (7 PSI, 93 Oct, MS45.0 + 5HP19)",
      setupType: "supercharger_centrifugal",
      ecuType: "ms45_0",
      transType: "zf_5hp19",
      fuelType: "gas93",
      cylinders: 6,
      displacementL: 2.5,
      compressionRatio: 10.5,
      targetBoostPsi: 7.0,
      targetWhp: 265,
      stockFlowCc: 215,
      newFlowCc: 440,
      ratedPressureBar: 3.0,
      railPressureBar: 3.5,
      stockMafIdMm: 70,
      newMafIdMm: 89,
    },
    m54b30_turbo_10psi_e85: {
      label: "M54B30 Single Turbo (10 PSI, E85, MS43/MS45.1 + Manual)",
      setupType: "turbo",
      ecuType: "ms45_1",
      transType: "manual",
      fuelType: "e85",
      cylinders: 6,
      displacementL: 3.0,
      compressionRatio: 10.2,
      targetBoostPsi: 10.0,
      targetWhp: 390,
      stockFlowCc: 250,
      newFlowCc: 750,
      ratedPressureBar: 3.0,
      railPressureBar: 3.5,
      stockMafIdMm: 76,
      newMafIdMm: 102,
    },
    n54_twin_18psi: {
      label: "N54 Upgraded Twins (18 PSI, 93 Oct, MSD80/81 + 6HP)",
      setupType: "turbo",
      ecuType: "msd80",
      transType: "zf_6hp",
      fuelType: "gas93",
      cylinders: 6,
      displacementL: 3.0,
      compressionRatio: 10.2,
      targetBoostPsi: 18.0,
      targetWhp: 480,
      stockFlowCc: 550,
      newFlowCc: 750,
      ratedPressureBar: 3.5,
      railPressureBar: 3.5,
      stockMafIdMm: 76,
      newMafIdMm: 89,
    },
  };

  function bsfcForFuel(fuelType, boosted) {
    // lb/hr per crank HP (typical conservative FI BSFC)
    if (fuelType === "e85") return boosted ? 0.82 : 0.68;
    return boosted ? 0.60 : 0.50;
  }

  /**
   * Compute pressure-corrected injector flow, MS45/MS43 K_TI scaling multiplier,
   * safe 80% duty-cycle HP ceiling, and estimated duty at target WHP.
   */
  function computeInjectorScaling(opts) {
    const cfg = Object.assign(
      {
        cylinders: 6,
        stockFlowCc: 215,
        newFlowCc: 440,
        ratedPressureBar: 3.0,
        railPressureBar: 3.5,
        fuelType: "gas93",
        targetWhp: 265,
        drivetrainLossPct: 16,
        boosted: true,
      },
      opts || {}
    );

    const pressureRatio = Math.sqrt(Math.max(0.5, cfg.railPressureBar) / Math.max(0.5, cfg.ratedPressureBar));
    const effectiveNewCc = cfg.newFlowCc * pressureRatio;
    const effectiveNewLbHr = effectiveNewCc / 10.5;
    const fuelStoichScale = cfg.fuelType === "e85" ? 1.32 : 1.0;

    // Injector scalar multiplier (K_TI / ti_b): smaller pulse width for larger injector,
    // scaled up ~1.32x when running E85.
    const ktiMultiplier = (cfg.stockFlowCc / effectiveNewCc) * fuelStoichScale;

    const bsfc = bsfcForFuel(cfg.fuelType, cfg.boosted);
    const maxCrankHp80 = (effectiveNewLbHr * cfg.cylinders * 0.80) / bsfc;
    const lossMult = 1 - Math.min(35, Math.max(0, cfg.drivetrainLossPct)) / 100;
    const maxWhp80 = maxCrankHp80 * lossMult;

    const targetCrankHp = cfg.targetWhp / lossMult;
    const requiredLbHrPerCyl = (targetCrankHp * bsfc) / cfg.cylinders;
    const estDutyPct = (requiredLbHrPerCyl / effectiveNewLbHr) * 100;

    const warnings = [];
    if (estDutyPct > 85) {
      warnings.push(
        `Estimated injector duty cycle is ${estDutyPct.toFixed(1)}% (above 80–85% safe ceiling) — step up to larger injectors.`
      );
    } else if (estDutyPct > 80) {
      warnings.push(
        `Estimated injector duty cycle is ${estDutyPct.toFixed(1)}% (near 80% ceiling) — monitor fuel pressure & trims closely at redline.`
      );
    }
    if (effectiveNewCc / cfg.stockFlowCc >= 3.5) {
      warnings.push(
        `New injectors are ${(effectiveNewCc / cfg.stockFlowCc).toFixed(1)}× larger than stock — verify battery-voltage dead-time (latency) table and minimum pulse width for clean warm idle.`
      );
    }
    if (cfg.fuelType === "e85") {
      warnings.push(
        "E85 requires ~30–35% more fuel volume than gasoline — verify fuel pump flow (e.g. Walbro 255/450) and cold-start cranking enrichment."
      );
    }

    return {
      effectiveNewCc,
      effectiveNewLbHr,
      ktiMultiplier,
      maxCrankHp80,
      maxWhp80,
      estDutyPct,
      bsfc,
      warnings,
    };
  }

  /**
   * Compute MAF housing area scaling multiplier and check stock 250 g/s MAF saturation.
   */
  function computeMafScaling(opts) {
    const cfg = Object.assign(
      {
        stockMafIdMm: 70,
        newMafIdMm: 89,
        targetWhp: 265,
        drivetrainLossPct: 16,
      },
      opts || {}
    );

    const areaRatio = Math.pow(Math.max(10, cfg.newMafIdMm) / Math.max(10, cfg.stockMafIdMm), 2);
    const lossMult = 1 - Math.min(35, Math.max(0, cfg.drivetrainLossPct)) / 100;
    const targetCrankHp = cfg.targetWhp / lossMult;
    // Rule of thumb: ~0.80 g/s per crank HP on gasoline
    const estPeakMafGs = targetCrankHp * 0.80;
    const estPeakMafKgH = estPeakMafGs * 3.6;

    const warnings = [];
    if (estPeakMafGs >= 245 && cfg.newMafIdMm <= cfg.stockMafIdMm + 2) {
      warnings.push(
        `Estimated peak airflow (${estPeakMafGs.toFixed(0)} g/s / ${estPeakMafKgH.toFixed(0)} kg/h) approaches or exceeds stock M54 MAF 5V / 1024 kg/h saturation — use an oversized MAF housing (3.5"–4.0"), slot-style HPX MAF, or MAP/Alpha-N scaling.`
      );
    }
    if (areaRatio > 1.05) {
      warnings.push(
        `Multiply the MAF transfer table (kg/h vs. V) by ~${areaRatio.toFixed(3)}× as a starting baseline, then dial in LTFT/STFT across idle and cruise before WOT.`
      );
    }

    return {
      areaRatio,
      estPeakMafGs,
      estPeakMafKgH,
      exceedsStockMaf: estPeakMafGs >= 245,
      warnings,
    };
  }

  /**
   * Compute conservative forced-induction timing-retard schedule, WOT Lambda/AFR target,
   * and BMW-specific hardware guardrails (MS45.0 narrowband O2, ZF 5HP19 torque limit, high-CR knock).
   */
  function computeBoostPlan(opts) {
    const cfg = Object.assign(
      {
        setupType: "supercharger_centrifugal",
        ecuType: "ms45_0",
        transType: "zf_5hp19",
        fuelType: "gas93",
        compressionRatio: 10.5,
        targetBoostPsi: 7.0,
        targetWhp: 265,
      },
      opts || {}
    );

    const psi = Math.max(0, Number(cfg.targetBoostPsi) || 0);
    const cr = Number(cfg.compressionRatio) || 10.5;

    // Conservative starting retard per PSI from NA WOT timing
    let degPerPsi = cfg.fuelType === "e85" ? 0.6 : cfg.fuelType === "gas91" ? 1.5 : 1.15;
    if (cr >= 10.2 && cfg.fuelType !== "e85") degPerPsi += 0.2;
    const totalRetardDeg = psi * degPerPsi;

    const targetLambda = cfg.fuelType === "e85" ? 0.80 : psi >= 10 ? 0.77 : 0.79;
    const targetGasAfr = targetLambda * 14.7;

    const warnings = [];
    if (cfg.ecuType === "ms45_0" && psi > 0) {
      warnings.push(
        "CRITICAL (MS45.0 Narrowband O2): Stock 2003–2005 Z4 MS45.0 uses narrowband upstream O2 sensors that cannot read WOT boost AFR. Install a dedicated wideband O2 gauge/logger (or convert to MS45.1 wideband) before making boosted pulls."
      );
    }
    if (cfg.transType === "zf_5hp19" && (psi >= 7.0 || cfg.targetWhp >= 260)) {
      warnings.push(
        "ZF 5HP19 Automatic Torque Ceiling: Stock 5HP19 (A5S 325Z) is factory-rated to ~300–325 Nm (~220–240 lb-ft). Above ~6–7 PSI / ~260 WHP, clutch slip and E-drum/converter wear risk rises sharply without a built transmission or manual swap."
      );
    }
    if (cr >= 10.2 && cfg.fuelType === "gas91" && psi > 6.5) {
      warnings.push(
        `High-Compression Pump-Gas Knock Risk: ${psi.toFixed(1)} PSI on ${cr}:1 CR with 91 octane leaves minimal knock margin — intercooling plus 93 octane, water/meth, or E85 is strongly recommended.`
      );
    } else if (cr >= 10.2 && cfg.fuelType === "gas93" && psi > 9.0) {
      warnings.push(
        `High-Compression Knock Margin: ${psi.toFixed(1)} PSI on ${cr}:1 CR with 93 octane requires an efficient intercooler and conservative timing; consider E85 or meth injection above ~8–9 PSI.`
      );
    }
    if (cfg.setupType === "supercharger_roots" && psi > 6.0) {
      warnings.push(
        "Roots / Twin-Screw SC produces full boost at low RPM — pull extra timing in the 2,500–4,500 RPM peak-torque zone and monitor IAT heat soak."
      );
    }

    return {
      targetBoostPsi: psi,
      targetBoostBar: psi * 0.0689476,
      degPerPsi,
      totalRetardDeg,
      targetLambda,
      targetGasAfr,
      warnings,
    };
  }

  /**
   * Format combined forced-induction tuning report for the UI panel.
   */
  function formatForcedInductionReport(inj, maf, boost) {
    const lines = [
      `=== Injector Scaling & Fuel Headroom ===`,
      `  Effective Flow @ Rail Pressure: ${inj.effectiveNewCc.toFixed(1)} cc/min (${inj.effectiveNewLbHr.toFixed(1)} lb/hr)`,
      `  DME Injector Scalar (K_TI / ti_b) Multiplier: ${inj.ktiMultiplier.toFixed(4)}×`,
      `  Safe 80% Duty Ceiling: ${inj.maxCrankHp80.toFixed(0)} crank HP (~${inj.maxWhp80.toFixed(0)} WHP) | Est. Duty @ Target: ${inj.estDutyPct.toFixed(1)}%`,
      "",
      `=== MAF Housing & Airflow Scaling ===`,
      `  Housing Cross-Section Multiplier: ${maf.areaRatio.toFixed(3)}×`,
      `  Estimated Peak Airflow: ${maf.estPeakMafGs.toFixed(1)} g/s (${maf.estPeakMafKgH.toFixed(0)} kg/h)${maf.exceedsStockMaf ? " [EXCEEDS STOCK 250 g/s MAF]" : ""}`,
      "",
      `=== Boost Timing & WOT Lambda Baseline ===`,
      `  Target Boost: ${boost.targetBoostPsi.toFixed(1)} PSI (${boost.targetBoostBar.toFixed(2)} bar)`,
      `  Starting Timing Retard: -${boost.degPerPsi.toFixed(2)}°/PSI (-${boost.totalRetardDeg.toFixed(1)}° total at peak boost vs. NA WOT)`,
      `  Target WOT Lambda: ${boost.targetLambda.toFixed(2)} λ (~${boost.targetGasAfr.toFixed(1)}:1 gasoline-scale AFR)`,
    ];

    const allWarnings = [...boost.warnings, ...inj.warnings, ...maf.warnings];
    if (allWarnings.length) {
      lines.push("", `=== Safety Warnings & Hardware Guardrails (${allWarnings.length}) ===`);
      for (const w of allWarnings) {
        lines.push(`  ! ${w}`);
      }
    }
    return {
      ok: allWarnings.length === 0,
      warningCount: allWarnings.length,
      text: lines.join("\n"),
    };
  }

  function initForcedInductionUi() {
    if (typeof document === "undefined") return;
    const $id = (id) => document.getElementById(id);
    if (!$id("fi-calc-btn")) return;

    function readNum(id, fallback) {
      const el = $id(id);
      const n = el ? Number(el.value) : NaN;
      return Number.isFinite(n) ? n : fallback;
    }

    function readVal(id, fallback) {
      const el = $id(id);
      return el && el.value ? el.value : fallback;
    }

    function recalculate() {
      const transType = readVal("fi-trans", "zf_5hp19");
      const drivetrainLossPct = transType === "manual" ? 14 : 18;
      const targetWhp = readNum("fi-target-whp", 265);
      const targetBoostPsi = readNum("fi-boost-psi", 7.0);
      const fuelType = readVal("fi-fuel", "gas93");

      const inj = computeInjectorScaling({
        cylinders: 6,
        stockFlowCc: readNum("fi-stock-inj", 215),
        newFlowCc: readNum("fi-new-inj", 440),
        ratedPressureBar: readNum("fi-rated-bar", 3.0),
        railPressureBar: readNum("fi-rail-bar", 3.5),
        fuelType,
        targetWhp,
        drivetrainLossPct,
        boosted: targetBoostPsi > 0,
      });

      const maf = computeMafScaling({
        stockMafIdMm: readNum("fi-stock-maf", 70),
        newMafIdMm: readNum("fi-new-maf", 89),
        targetWhp,
        drivetrainLossPct,
      });

      const boost = computeBoostPlan({
        setupType: readVal("fi-setup", "supercharger_centrifugal"),
        ecuType: readVal("fi-ecu", "ms45_0"),
        transType,
        fuelType,
        compressionRatio: readNum("fi-cr", 10.5),
        targetBoostPsi,
        targetWhp,
      });

      const rep = formatForcedInductionReport(inj, maf, boost);
      const badge = $id("fi-badge");
      if (badge) {
        badge.className = rep.warningCount === 0 ? "maps-badge-ok" : "maps-badge-warn";
        badge.textContent =
          `K_TI ${inj.ktiMultiplier.toFixed(3)}× · MAF ${maf.areaRatio.toFixed(2)}× · ` +
          `Retard -${boost.totalRetardDeg.toFixed(1)}° · Target ${boost.targetLambda.toFixed(2)} λ ` +
          `(${rep.warningCount} warning${rep.warningCount === 1 ? "" : "s"})`;
      }
      const out = $id("fi-details");
      if (out) {
        out.hidden = false;
        out.textContent = rep.text;
      }
    }

    function applyPreset(key) {
      const p = PRESETS[key];
      if (!p) return;
      const set = (id, val) => {
        const el = $id(id);
        if (el) el.value = String(val);
      };
      set("fi-setup", p.setupType);
      set("fi-ecu", p.ecuType);
      set("fi-trans", p.transType);
      set("fi-fuel", p.fuelType);
      set("fi-cr", p.compressionRatio);
      set("fi-boost-psi", p.targetBoostPsi);
      set("fi-target-whp", p.targetWhp);
      set("fi-stock-inj", p.stockFlowCc);
      set("fi-new-inj", p.newFlowCc);
      set("fi-rated-bar", p.ratedPressureBar);
      set("fi-rail-bar", p.railPressureBar);
      set("fi-stock-maf", p.stockMafIdMm);
      set("fi-new-maf", p.newMafIdMm);
      recalculate();
    }

    $id("fi-calc-btn")?.addEventListener("click", recalculate);
    $id("fi-preset-select")?.addEventListener("change", (e) => {
      if (e.target.value) applyPreset(e.target.value);
    });
  }

  return {
    PRESETS,
    computeInjectorScaling,
    computeMafScaling,
    computeBoostPlan,
    formatForcedInductionReport,
    initForcedInductionUi,
  };
});
