/**
 * Resting metabolic rate (RMR) in kcal/day from body weight, body surface area or lean body mass.
 *
 * RMR is measured under looser conditions than BMR and runs slightly higher. **Not medical advice.**
 *
 * ## Choosing an equation
 *
 * | You know | Use | Example |
 * |---|---|---|
 * | Lean body mass | {@link KatchMcArdleEstimator} | 60 kg lean: 1666 |
 * | Lean body mass, athlete | {@link CunninghamEstimator} | 60 kg lean: 1820 |
 * | Surface area | {@link BSARMREstimator} | man, 1.85 m²: 1687.2 |
 * | Weight only | {@link QuickRMREstimator} | man, 70 kg: 1694 |
 *
 * Lean body mass can come from {@link composition.mass}; surface area from {@link composition.surfaceArea}. With only age, weight and height, use {@link cardiovascular.energy.bmr}.
 *
 * @module
 */
import * as check from '../../validation.js';
import { Gender } from "../../enums.js";

/**
 * Common shape of the sex-based RMR rules. The meaning of `value` depends on the rule: weight in kg or surface area in m².
 *
 * Because the two take different quantities, swapping one for the other without changing the value gives nonsense.
 *
 * @example
 * const rule: cardiovascular.GenderRMREstimator = new QuickRMREstimator();
 * rule.estimate(Gender.Female, 60); // 1320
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
   * estimator.estimate(Gender.Female, 60); // 1320
   */
  estimate(gender: Gender, value: number): number;
}

/**
 * Rough resting metabolic rate from body weight alone.
 *
 * ## Equation
 *
 * Men: `24.2 × weight`; women: `22 × weight` (kcal/day, weight in kg).
 *
 * ## Limitations
 *
 * Ignores age, height and body fat, so it overestimates at high body fat.
 *
 * ## Source
 *
 * **Unverified:** a rule of thumb with no primary source identified.
 *
 * @example
 * new QuickRMREstimator().estimate(Gender.Male, 70); // 1694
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
 * Resting metabolic rate from body surface area.
 *
 * ## Equation
 *
 * Men: `912 × BSA`; women: `840 × BSA` (38 and 35 kcal per m² per hour), BSA in m².
 *
 * ## Limitations
 *
 * The result inherits the error of whichever surface area formula you used, and ignores age.
 *
 * ## Source
 *
 * **Unverified:** standard textbook constants with no primary source identified.
 *
 * @example
 * new BSARMREstimator().estimate(Gender.Female, 1.65); // 1386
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
 * Holds a person's sex and applies a sex-based RMR rule to a weight or surface area.
 *
 * @example
 * const person = new RMR(Gender.Male, new QuickRMREstimator());
 * person.calculate(70); // 1694
 * person.setEstimator(new BSARMREstimator());
 * person.calculate(1.85); // 1687.2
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
   * rmr.calculate(1.9); // 1732.8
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
 * Common shape of the lean-body-mass RMR equations: lean mass in kg to kcal/day.
 *
 * @example
 * const equation: cardiovascular.RMRLBMEstimator = new CunninghamEstimator();
 * equation.estimate(55); // 1710
 */
export interface RMRLBMEstimator {
  /**
   * Estimates Resting Metabolic Rate.
   * @param lbm Lean Body Mass in kg
   * @returns Estimated RMR in kcal/day
   *
   * @example
   * const estimator = new cardiovascular.energy.rmr.CunninghamEstimator();
   * estimator.estimate(55); // 1710
   */
  estimate(lbm: number): number;
}

/**
 * Resting metabolic rate from lean body mass with the Katch–McArdle equation.
 *
 * ## Equation
 *
 * `RMR = 370 + 21.6 × lean mass (kg)`
 *
 * ## Limitations
 *
 * Only as good as the lean mass estimate.
 *
 * ## Compared with alternatives
 *
 * Reads about 150 to 200 kcal/day lower than {@link CunninghamEstimator} for typical lean masses.
 *
 * ## Source
 *
 * McArdle, Katch and Katch (2006), *Essentials of Exercise Physiology*, p. 266. **Unverified** against the book.
 *
 * @example
 * new KatchMcArdleEstimator().estimate(60); // 1666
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
 * Resting metabolic rate from lean body mass with the Cunningham equation, often used for athletes.
 *
 * ## Equation
 *
 * `RMR = 500 + 22 × lean mass (kg)`
 *
 * ## Limitations
 *
 * Only as good as the lean mass estimate.
 *
 * ## Compared with alternatives
 *
 * Higher than {@link KatchMcArdleEstimator} at any lean mass.
 *
 * ## Source
 *
 * Cunningham (1980), *Am J Clin Nutr* 33:2372–2374. **Unverified** against the paper.
 *
 * @example
 * new CunninghamEstimator().estimate(60); // 1820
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
 * Applies a lean-body-mass RMR equation, and lets you change equation without changing the calling code.
 *
 * @example
 * const calculator = new RestingMetabolicRate(new KatchMcArdleEstimator());
 * calculator.estimate(60); // 1666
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
