/**
 * Basal metabolic rate (BMR), the energy used at complete rest, from sex, age, weight and height.
 *
 * **Not medical advice.** Predictions for one person can be off by 10% or more; do not use them alone to set a restrictive diet.
 *
 * ## Choosing an equation
 *
 * | Formula | Start here when | Man, 30 y, 70 kg, 1.75 m | Woman, 30 y, 60 kg, 1.65 m |
 * |---|---|---|---|
 * | {@link MSJ} | Default for adults, including overweight | 1650.5 | 1322.1 |
 * | {@link RevisedHB} | Matching work that used revised Harris–Benedict | 1695.7 | 1383.7 |
 * | {@link HB} | Matching historical results | 1702 | 1393.8 |
 *
 * All results are kcal/day. If you know lean body mass, see {@link cardiovascular.energy.rmr}; for a whole day including activity, {@link cardiovascular.energy.tee}.
 *
 * @module
 */
import * as check from '../../validation.js';
import { Gender } from "../../enums.js";

/**
 * Common shape of the BMR equations: age (years), weight (kg) and height (m) to kcal/day. Sex is fixed when the object is created.
 *
 * @example
 * const equation: cardiovascular.BMREstimator = new MSJ(Gender.Male);
 * equation.predict(30, 70, 1.75); // ≈ 1650.5
 */
export interface BMREstimator {
  /**
   * Predicts BMR based on given parameters
   * @param age Age in years
   * @param weight Weight in kg
   * @param height Height in meters
   * @returns Estimated BMR in kcal/day
   *
   * @example
   * const bmr = new cardiovascular.energy.bmr.MSJ(Gender.Female);
   * // age in years, weight in kg, height in meters
   * bmr.predict(30, 60, 1.65); // ≈ 1322.1
   */
  predict(age: number, weight: number, height: number): number;
}

/**
 * Base class for BMR equations that stores and validates sex. Extend it to add an equation.
 *
 * @example
 * class PerKilogram extends BaseBMREstimator {
 *   predict(_age: number, weight: number, _height: number): number {
 *     return 22 * weight;
 *   }
 * }
 * new PerKilogram(Gender.Male).predict(30, 70, 1.75); // 1540
 */
export abstract class BaseBMREstimator implements BMREstimator {
  /** Biological sex, which selects the regression coefficients. */
  public gender: Gender;

  /** @param gender - biological sex used to select the regression coefficients */
  constructor(gender: Gender) {
  this.gender = check.gender(gender);
  }

  /**
   * Predicts basal metabolic rate.
   *
   * @param age - age in years
   * @param weight - weight in kg
   * @param height - height in meters
   * @returns BMR in kcal/day
   *
   * @example
   * const bmr = new cardiovascular.energy.bmr.MSJ(Gender.Female);
   * // age in years, weight in kg, height in meters
   * bmr.predict(30, 60, 1.65); // ≈ 1322.1
   */
  abstract predict(age: number, weight: number, height: number): number;
}

/**
 * Basal metabolic rate by the original 1918 Harris–Benedict equations.
 *
 * ## Equation
 *
 * Height H in cm (pass meters), weight W in kg, age A in years:
 * - Men: `13.7516W + 5.0033H − 6.7550A + 66.4730`
 * - Women: `9.5634W + 1.8496H − 4.6756A + 655.0955`
 *
 * ## Study population
 *
 * Healthy American adults measured in the early twentieth century; few were old or obese.
 *
 * ## Limitations
 *
 * Tends to overestimate in modern populations.
 *
 * ## Compared with alternatives
 *
 * Prefer {@link MSJ} for new work. See the {@link cardiovascular.energy.bmr | table}.
 *
 * ## Source
 *
 * Harris and Benedict (1918), {@link https://doi.org/10.1073/pnas.4.12.370 | PNAS 4:370–373}. **Unverified** against the paper.
 *
 * @example
 * new HB(Gender.Male).predict(30, 70, 1.75); // ≈ 1702
 */
export class HB extends BaseBMREstimator {
  /**
   * Predicts BMR using the Harris-Benedict equation
   *
   * When to use: For general population BMR estimation, widely used but may overestimate in some cases
   *
   * @param age Age in years
   * @param weight Weight in kg
   * @param height Height in meters
   * @returns Estimated BMR in kcal/day
   * 
   * @example
   * const hbEstimator = new cardiovascular.energy.bmr.HB(Gender.Female);
   * const bmr = hbEstimator.predict(35, 65, 1.70);
   * console.log(bmr); // Outputs the estimated BMR
   * 
   */
  predict(age: number, weight: number, height: number): number {
    check.age(age);
    check.positive(weight, 'weight (kg)');
    const heightCm = check.height(height) * 100;
      if(this.gender === Gender.Female) {
          return (9.5634*weight)+(1.8496*heightCm)-(4.6756*age)+655.0955;
      }
      return (13.7516*weight)+(5.0033*heightCm)-(6.7550*age)+66.4730;
  }
}

/**
 * Basal metabolic rate by the Harris–Benedict equations as re-fitted by Roza and Shizgal in 1984.
 *
 * ## Equation
 *
 * Height H in cm (pass meters):
 * - Men: `13.397W + 4.799H − 5.677A + 88.362`
 * - Women: `9.247W + 3.098H − 4.330A + 447.593`
 *
 * ## Study population
 *
 * The Harris–Benedict data with added subjects extending the age range.
 *
 * ## Limitations
 *
 * Reported to overestimate in underweight people.
 *
 * ## Compared with alternatives
 *
 * Usually close to {@link HB}; {@link MSJ} is often lower.
 *
 * ## Source
 *
 * Roza and Shizgal (1984), *Am J Clin Nutr* 40:168–182. **Unverified** against the paper.
 *
 * @example
 * new RevisedHB(Gender.Female).predict(30, 60, 1.65); // ≈ 1383.7
 */
export class RevisedHB extends BaseBMREstimator {
  /**
   * Predicts BMR using the Revised Harris-Benedict equation
   *
   * When to use: For a more accurate BMR estimation compared to the original Harris-Benedict equation, especially for individuals with higher body mass
   *
   * @param age Age in years
   * @param weight Weight in kg
   * @param height Height in meters
   * @returns Estimated BMR in kcal/day
   * 
   * @example
   * const revisedHBEstimator = new cardiovascular.energy.bmr.RevisedHB(Gender.Male);
   * const bmr = revisedHBEstimator.predict(38, 80, 1.80);
   * console.log(bmr); // Outputs the estimated BMR
   * 
   */
  predict(age: number, weight: number, height: number): number {
    check.age(age);
    check.positive(weight, 'weight (kg)');
    const heightCm = check.height(height) * 100;
      if(this.gender === Gender.Female) {
          return (9.247*weight)+(3.098*heightCm)-(4.330*age)+447.593;
      }
      return (13.397*weight)+(4.799*heightCm)-(5.677*age)+88.362;
  }
}

/**
 * Basal metabolic rate by the Mifflin–St Jeor equation, a common default for healthy adults.
 *
 * ## Equation
 *
 * Height H in cm (pass meters):
 * - Men: `9.99W + 6.25H − 4.92A + 5`
 * - Women: `9.99W + 6.25H − 4.92A − 161`
 *
 * ## Study population
 *
 * 498 healthy adults aged 19 to 78, including people with obesity.
 *
 * ## Limitations
 *
 * Not for children, pregnancy or illness; ignores body composition.
 *
 * ## Compared with alternatives
 *
 * Often the closest to measured resting energy among weight-and-height equations. See the {@link cardiovascular.energy.bmr | table}.
 *
 * ## Source
 *
 * Mifflin et al. (1990), {@link https://pubmed.ncbi.nlm.nih.gov/2305711/ | PMID 2305711}. **Unverified** against the paper.
 *
 * @example
 * new MSJ(Gender.Female).predict(30, 60, 1.65); // ≈ 1322.1
 */
export class MSJ extends BaseBMREstimator {
  /**
   * Predicts BMR using the Mifflin-St Jeor equation
   *
   * When to use: Considered one of the most accurate equations for estimating BMR in non-obese individuals
   *
   * @param age Age in years
   * @param weight Weight in kg
   * @param height Height in meters
   * @returns Estimated BMR in kcal/day
   * 
   * @example
   * const msjEstimator = new cardiovascular.energy.bmr.MSJ(Gender.Female);
   * const bmr = msjEstimator.predict(35, 65, 1.70);
   * console.log(bmr); // Outputs the estimated BMR
   * 
   */
  predict(age: number, weight: number, height: number): number {
    check.age(age);
    check.positive(weight, 'weight (kg)');
    const heightCm = check.height(height) * 100;
      if(this.gender === Gender.Female) {
          return (9.99 * weight + 6.25 * heightCm - 4.92 * age - 161);
      }
      return (9.99 * weight + 6.25 * heightCm - 4.92 * age + 5);
  }

}