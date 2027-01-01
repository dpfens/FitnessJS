/**
 * Resting metabolic rate (RMR) in kcal/day, from body weight, body surface area or lean body mass.
 *
 * @module
 */
import * as check from '../../validation.js';
import { Gender } from "../../enums.js";

/**
 * Strategy interface for gender-based Resting Metabolic Rate (RMR)
 * estimation algorithms. Implement this to add new equations without
 * modifying existing code.
 *
 * @group From body size
 */
export interface GenderRMREstimator {
  /**
   * Estimates Resting Metabolic Rate.
   * @param gender Biological sex used to select the correct coefficient
   * @param value The input measurement the formula is based on
   * (e.g., weight in kg, or Body Surface Area in m², depending on strategy)
   * @returns Estimated RMR in kcal/day
   *
   * @example
   * const estimator = new cardiovascular.energy.rmr.QuickRMREstimator();
   * estimator.estimate(Gender.Female, 60); // 1320 (kcal/day)
   */
  estimate(gender: Gender, value: number): number;
}

/**
 * Quick estimate of RMR based on body weight.
 *
 * When to use: For a rapid, rough estimate of RMR when precise
 * calculations are not necessary.
 *
 * @group From body size
 *
 * @example
 * const estimator = new cardiovascular.energy.rmr.QuickRMREstimator();
 * estimator.estimate(Gender.Male, 70); // 1694 (kcal/day for 70 kg)
 */
export class QuickRMREstimator implements GenderRMREstimator {
  /**
   * Estimates resting metabolic rate from body weight, using a fixed number of kcal per kg for each sex.
   *
   * @param gender Biological sex used to select the correct coefficient
   * @param weight Body weight in kg
   * @returns Estimated RMR in kcal/day
   *
   * @example
   * const estimator = new QuickRMREstimator();
   * const quickRMR = estimator.estimate(Gender.Male, 75);
   * console.log(quickRMR);
   */
  estimate(gender: Gender, weight: number): number {
    check.gender(gender);
    check.positive(weight, 'weight (kg)');
    if (gender === Gender.Female) {
      return weight * 22;
    }
    return weight * 24.2;
  }
}

/**
 * RMR estimate based on Body Surface Area (BSA).
 *
 * When to use: When a more accurate RMR estimate is needed, especially
 * for individuals with unusual body compositions.
 *
 * @group From body size
 *
 * @example
 * const estimator = new cardiovascular.energy.rmr.BSARMREstimator();
 * estimator.estimate(Gender.Male, 1.9); // ≈ 1732.8 (kcal/day for 1.9 m^2)
 */
export class BSARMREstimator implements GenderRMREstimator {
  /**
   * Estimates resting metabolic rate from body surface area.
   *
   * @param gender Biological sex used to select the correct coefficient
   * @param bsa Body Surface Area in m²
   * @returns Estimated RMR in kcal/day
   *
   * @example
   * const estimator = new BSARMREstimator();
   * const bsaRMR = estimator.estimate(Gender.Female, 1.65);
   * console.log(bsaRMR);
   */
  estimate(gender: Gender, bsa: number): number {
    check.gender(gender);
    check.positive(bsa, 'bsa (m^2)');
    if (gender === Gender.Female) {
      return bsa * 840;
    }
    return bsa * 912;
  }
}

/**
 * Context class for estimating Resting Metabolic Rate (RMR) by gender.
 * Delegates the actual calculation to a pluggable {@link GenderRMREstimator}.
 *
 * @class RMR
 *
 * @group From body size
 *
 * @example
 * const rmr = new cardiovascular.energy.rmr.RMR(Gender.Male, new cardiovascular.energy.rmr.QuickRMREstimator());
 * rmr.calculate(70); // 1694 (kcal/day for 70 kg)
 */
export class RMR {
  /** Biological sex passed to the estimation strategy. */
  public gender: Gender;
  private estimator: GenderRMREstimator;

  /**
   * @param gender Biological sex used by the estimation strategy
   * @param estimator The RMR estimation strategy to use
   * (e.g., {@link QuickRMREstimator} or {@link BSARMREstimator})
   *
   * @example
   * const rmr = new cardiovascular.energy.rmr.RMR(Gender.Female, new cardiovascular.energy.rmr.BSARMREstimator());
   */
  constructor(gender: Gender, estimator: GenderRMREstimator) {
    this.gender = gender;
    this.estimator = estimator;
  }

  /**
   * Swaps the estimation strategy at runtime.
   * @param estimator The new strategy to use
   *
   * @example
   * const rmr = new cardiovascular.energy.rmr.RMR(Gender.Male, new cardiovascular.energy.rmr.QuickRMREstimator());
   * rmr.setEstimator(new cardiovascular.energy.rmr.BSARMREstimator());
   * rmr.calculate(1.9); // ≈ 1732.8 (the input is now body surface area in m^2)
   */
  setEstimator(estimator: GenderRMREstimator): void {
    this.estimator = estimator;
  }

  /**
   * Estimates RMR using the currently assigned strategy.
   * @param value The input measurement the current strategy expects
   * (e.g., weight in kg for {@link QuickRMREstimator}, or BSA in m²
   * for {@link BSARMREstimator})
   * @returns Estimated RMR in kcal/day
   *
   * @example
   * const rmrCalculator = new RMR(Gender.Male, new QuickRMREstimator());
   * const quickRMR = rmrCalculator.calculate(75);
   * console.log(quickRMR);
   *
   * // Swap strategies without changing calling code
   * rmrCalculator.setEstimator(new BSARMREstimator());
   * const bsaRMR = rmrCalculator.calculate(1.9);
   * console.log(bsaRMR);
   */
  calculate(value: number): number {
    return this.estimator.estimate(this.gender, value);
  }
}

/**
 * Strategy interface for Resting Metabolic Rate (RMR) estimation algorithms.
 * Implement this to add new equations without modifying existing code.
 *
 * @group From lean body mass
 */
export interface RMRLBMEstimator {
  /**
   * Estimates Resting Metabolic Rate.
   * @param lbm Lean Body Mass in kg
   * @returns Estimated RMR in kcal/day
   *
   * @example
   * const estimator = new cardiovascular.energy.rmr.CunninghamEstimator();
   * estimator.estimate(55); // 1710 (kcal/day)
   */
  estimate(lbm: number): number;
}

/**
 * Katch-McArdle formula for calculating RMR.
 *
 * When to use: When lean body mass is known, provides a more accurate
 * estimate for athletes or individuals with higher muscle mass.
 *
 * @see McArdle (2006), Essentials of Exercise Physiology, p. 266.
 *
 * @group From lean body mass
 *
 * @example
 * const estimator = new cardiovascular.energy.rmr.KatchMcArdleEstimator();
 * estimator.estimate(60); // 1666 (kcal/day for 60 kg of lean mass)
 */
export class KatchMcArdleEstimator implements RMRLBMEstimator {
  /**
   * Estimates resting metabolic rate from lean body mass with the Katch-McArdle formula.
   *
   * @param lbm Lean Body Mass in kg
   * @returns Estimated RMR in kcal/day
   *
   * @example
   * const estimator = new KatchMcArdleEstimator();
   * const lbm = 55; // kg
   * const rmr = estimator.estimate(lbm);
   * console.log(rmr);
   */
  estimate(lbm: number): number {
    check.positive(lbm, 'lbm (kg)');
    return 370 + 21.6 * lbm;
  }
}

/**
 * Cunningham equation for calculating RMR.
 *
 * When to use: Similar to Katch-McArdle, use when lean body mass is known.
 * Often preferred for athletes due to its accuracy in this population.
 *
 * @group From lean body mass
 *
 * @example
 * const estimator = new cardiovascular.energy.rmr.CunninghamEstimator();
 * estimator.estimate(60); // 1820 (kcal/day for 60 kg of lean mass)
 */
export class CunninghamEstimator implements RMRLBMEstimator {
  /**
   * Estimates resting metabolic rate from lean body mass with the Cunningham formula.
   *
   * @param lbm Lean Body Mass in kg
   * @returns Estimated RMR in kcal/day
   *
   * @example
   * const estimator = new CunninghamEstimator();
   * const lbm = 60; // kg
   * const rmr = estimator.estimate(lbm);
   * console.log(rmr);
   */
  estimate(lbm: number): number {
    check.positive(lbm, 'lbm (kg)');
    return 500 + 22 * lbm;
  }
}

/**
 * Context class for estimating Resting Metabolic Rate (RMR) from
 * Lean Body Mass. Delegates the actual calculation to a pluggable
 * {@link RMRLBMEstimator}.
 *
 * @class RestingMetabolicRate
 *
 * @group From lean body mass
 *
 * @example
 * const rmr = new cardiovascular.energy.rmr.RestingMetabolicRate(new cardiovascular.energy.rmr.KatchMcArdleEstimator());
 * rmr.estimate(60); // 1666 (kcal/day for 60 kg of lean mass)
 */
export class RestingMetabolicRate {
  private estimator: RMRLBMEstimator;

  /**
   * @param estimator The RMR estimation strategy to use
   * (e.g., {@link KatchMcArdleEstimator} or {@link CunninghamEstimator})
   *
   * @example
   * const estimator = new cardiovascular.energy.rmr.CunninghamEstimator();
   * const rmr = new cardiovascular.energy.rmr.RestingMetabolicRate(estimator);
   */
  constructor(estimator: RMRLBMEstimator) {
    this.estimator = estimator;
  }

  /**
   * Swaps the estimation strategy at runtime.
   * @param estimator The new strategy to use
   *
   * @example
   * const rmr = new cardiovascular.energy.rmr.RestingMetabolicRate(new cardiovascular.energy.rmr.KatchMcArdleEstimator());
   * rmr.estimate(60); // 1666
   * rmr.setEstimator(new cardiovascular.energy.rmr.CunninghamEstimator());
   * rmr.estimate(60); // 1820
   */
  setEstimator(estimator: RMRLBMEstimator): void {
    this.estimator = estimator;
  }

  /**
   * Estimates RMR using the currently assigned strategy.
   * @param lbm Lean Body Mass in kg
   * @returns Estimated RMR in kcal/day
   *
   * @example
   * const rmr = new RestingMetabolicRate(new KatchMcArdleEstimator());
   * console.log(rmr.estimate(55));
   *
   * // Swap strategies without changing calling code
   * rmr.setEstimator(new CunninghamEstimator());
   * console.log(rmr.estimate(55));
   */
  estimate(lbm: number): number {
    return this.estimator.estimate(lbm);
  }
}
