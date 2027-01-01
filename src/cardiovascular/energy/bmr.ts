/**
 * Basal metabolic rate (BMR) in kcal/day.
 *
 * @module
 */
import * as check from '../../validation.js';
import { Gender } from "../../enums.js";

/** Formula predicting basal metabolic rate. */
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
   * bmr.predict(30, 60, 1.65); // ≈ 1322.1 (kcal/day)
   */
  predict(age: number, weight: number, height: number): number;
}

/**
 * Base class for estimating Basal Metabolic Rate (BMR)
 * @class BaseBMREstimator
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
   * bmr.predict(30, 60, 1.65); // ≈ 1322.1 (kcal/day)
   */
  abstract predict(age: number, weight: number, height: number): number;
}

/**
 * Harris-Benedict equation for estimating BMR
 * @class HB
 * @extends BaseBMREstimator
 *
 * @see Harris and Benedict (1918), PNAS 4(12):370-373. {@link https://doi.org/10.1073/pnas.4.12.370 | doi:10.1073/pnas.4.12.370}
 *
 * @example
 * const bmr = new cardiovascular.energy.bmr.HB(Gender.Male);
 * bmr.predict(30, 70, 1.75); // ≈ 1702 (kcal/day)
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
 * Revised Harris-Benedict equation for estimating BMR
 * @class RevisedHB
 * @extends BaseBMREstimator
 *
 * @remarks
 * Accurate for normal-weight, overweight and obese people; tends to overestimate in underweight people.
 * @see Roza and Shizgal (1984), Am J Clin Nutr 40:168-182.
 *
 * @example
 * const bmr = new cardiovascular.energy.bmr.RevisedHB(Gender.Male);
 * bmr.predict(30, 70, 1.75); // ≈ 1695.7 (kcal/day)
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
 * Mifflin-St Jeor equation for estimating BMR
 * @class MSJ
 * @extends BaseBMREstimator
 *
 * @see Mifflin et al. (1990), Am J Clin Nutr 51(2):241-247. {@link https://pubmed.ncbi.nlm.nih.gov/2305711/ | PMID 2305711}
 *
 * @example
 * const bmr = new cardiovascular.energy.bmr.MSJ(Gender.Male);
 * bmr.predict(30, 70, 1.75); // ≈ 1650.5 (kcal/day)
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