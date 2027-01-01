/**
 * Body fat percentage from body density, BMI or waist circumference. Percentages are returned as decimals.
 *
 * @module
 */
import * as check from '../validation.js';
import { Gender } from "../enums.js";

/**
 * Common input for formulas that convert body density to body fat percentage.
 *
 * @group From body density
 */
export interface BodyDensityFatParams {
  /** body density in g/cc */
  bd: number;
}

/**
 * Estimator interface for population-specific formulas converting
 * Body Density (Db) to Percent Body Fat (%BF).
 *
 * @group From body density
 */
export interface BodyDensityFatEstimator {
  /**
   * Converts body density to body fat percentage.
   *
   * @returns body fat percentage as a decimal
   *
   * @example
   * const estimator = new composition.fat.SiriFatEstimator();
   * estimator.estimate({ bd: 1.07 }); // ≈ 0.1262 (body fat as a decimal)
   */
  estimate(params: BodyDensityFatParams): number;
}

/**
 * Brozek formula
 *
 * @remarks
 * Body density in g/cc; result is a decimal fraction.
 * @see Brožek et al. (1963), Ann N Y Acad Sci 110:113-140. {@link https://doi.org/10.1111/j.1749-6632.1963.tb17079.x | doi:10.1111/j.1749-6632.1963.tb17079.x}
 *
 * @group From body density
 *
 * @example
 * const estimator = new composition.fat.BrozekFatEstimator();
 * estimator.estimate({ bd: 1.055 }); // ≈ 0.1898 (body fat as a decimal)
 */
export class BrozekFatEstimator implements BodyDensityFatEstimator {
  /**
   * Converts body density to body fat with the Brozek formula.
   *
   * @param params - body density in g/cc
   * @returns body fat percentage as a decimal
   *
   * @example
   * const estimator = new composition.fat.BrozekFatEstimator();
   * estimator.estimate({ bd: 1.055 }); // ≈ 0.1898 (body fat as a decimal)
   */
  estimate({ bd }: BodyDensityFatParams): number {
    check.inRange(bd, 0.8, 1.2, 'body density (g/cc)');
    return 4.57 / bd - 4.142;
  }
}

/**
 * Ortiz formula (African American females)
 *
 * @remarks
 * Body density in g/cc; result is a decimal fraction.
 * @see Ortiz et al. (1992), Am J Clin Nutr 55:8-13.
 *
 * @group From body density
 *
 * @example
 * const estimator = new composition.fat.OrtizFatEstimator();
 * estimator.estimate({ bd: 1.055 }); // ≈ 0.2111 (body fat as a decimal)
 */
export class OrtizFatEstimator implements BodyDensityFatEstimator {
  /**
   * Converts body density to body fat with the Ortiz formula.
   *
   * @param params - body density in g/cc
   * @returns body fat percentage as a decimal
   *
   * @example
   * const estimator = new composition.fat.OrtizFatEstimator();
   * estimator.estimate({ bd: 1.055 }); // ≈ 0.2111 (body fat as a decimal)
   */
  estimate({ bd }: BodyDensityFatParams): number {
    check.inRange(bd, 0.8, 1.2, 'body density (g/cc)');
    return 4.832 / bd - 4.369;
  }
}

/**
 * Schutte formula (African American males)
 *
 * @remarks
 * Body density in g/cc; result is a decimal fraction.
 * @see Schutte et al. (1984), J Appl Physiol 56(6).
 *
 * @group From body density
 *
 * @example
 * const estimator = new composition.fat.SchutteFatEstimator();
 * estimator.estimate({ bd: 1.055 }); // ≈ 0.218 (body fat as a decimal)
 */
export class SchutteFatEstimator implements BodyDensityFatEstimator {
  /**
   * Converts body density to body fat with the Schutte formula.
   *
   * @param params - body density in g/cc
   * @returns body fat percentage as a decimal
   *
   * @example
   * const estimator = new composition.fat.SchutteFatEstimator();
   * estimator.estimate({ bd: 1.055 }); // ≈ 0.218 (body fat as a decimal)
   */
  estimate({ bd }: BodyDensityFatParams): number {
    check.inRange(bd, 0.8, 1.2, 'body density (g/cc)');
    return 4.374 / bd - 3.928;
  }
}

/**
 * Siri formula
 *
 * @remarks
 * Body density in g/cc; result is a decimal fraction.
 * @see Siri (1961), in Techniques for Measuring Body Composition, pp. 224-244.
 *
 * @group From body density
 *
 * @example
 * const estimator = new composition.fat.SiriFatEstimator();
 * estimator.estimate({ bd: 1.055 }); // ≈ 0.1919 (body fat as a decimal)
 */
export class SiriFatEstimator implements BodyDensityFatEstimator {
  /**
   * Converts body density to body fat with the Siri formula.
   *
   * @param params - body density in g/cc
   * @returns body fat percentage as a decimal
   *
   * @example
   * const estimator = new composition.fat.SiriFatEstimator();
   * estimator.estimate({ bd: 1.055 }); // ≈ 0.1919 (body fat as a decimal)
   */
  estimate({ bd }: BodyDensityFatParams): number {
    check.inRange(bd, 0.8, 1.2, 'body density (g/cc)');
    return 4.95 / bd - 4.5;
  }
}

/**
 * Wagner formula (African American males)
 *
 * @remarks
 * Body density in g/cc; result is a decimal fraction.
 * @see Wagner and Heyward (2001), J Appl Physiol 90:649-656.
 *
 * @group From body density
 *
 * @example
 * const estimator = new composition.fat.WagnerFatEstimator();
 * estimator.estimate({ bd: 1.055 }); // ≈ 0.2166 (body fat as a decimal)
 */
export class WagnerFatEstimator implements BodyDensityFatEstimator {
  /**
   * Converts body density to body fat with the Wagner formula.
   *
   * @param params - body density in g/cc
   * @returns body fat percentage as a decimal
   *
   * @example
   * const estimator = new composition.fat.WagnerFatEstimator();
   * estimator.estimate({ bd: 1.055 }); // ≈ 0.2166 (body fat as a decimal)
   */
  estimate({ bd }: BodyDensityFatParams): number {
    check.inRange(bd, 0.8, 1.2, 'body density (g/cc)');
    return 4.86 / bd - 4.39;
  }
}

/**
 * Common input for formulas that estimate body fat percentage from BMI.
 *
 * @group From BMI
 */
export interface BmiFatParams {
  /** Biological sex, which selects the regression coefficients. */
  gender: Gender;
  /** age in years */
  age: number;
  /** weight in kg */
  weight: number;
  /** height in meters */
  height: number;
}

/**
 * Estimator interface for age-group-specific formulas estimating
 * body fat percentage from BMI.
 *
 * @group From BMI
 */
export interface BmiFatEstimator {
  /**
   * Estimates body fat percentage from BMI, age and sex.
   *
   * @returns body fat percentage as a decimal
   *
   * @example
   * const estimator = new composition.fat.AdultBmiFatEstimator();
   * estimator.estimate({ gender: Gender.Female, age: 30, weight: 62, height: 1.68 }); // ≈ 0.2786
   */
  estimate(params: BmiFatParams): number;
}

/**
 * Estimates body fat percentage from BMI in children.
 *
 * @see Deurenberg, Weststrate and Seidell (1991), Br J Nutr 65(2):105-114. {@link https://doi.org/10.1079/BJN19910073 | doi:10.1079/BJN19910073}
 *
 * @group From BMI
 *
 * @example
 * const estimator = new composition.fat.ChildBmiFatEstimator();
 * estimator.estimate({ gender: Gender.Female, age: 11, weight: 38, height: 1.45 }); // ≈ 0.2099
 */
export class ChildBmiFatEstimator implements BmiFatEstimator {
  /**
   * Estimates child body fat from BMI, age and gender.
   *
   * @param params - gender, age in years, weight in kg, height in meters
   * @returns body fat percentage as a decimal
   *
   * @example
   * const estimator = new composition.fat.ChildBmiFatEstimator();
   * estimator.estimate({ gender: Gender.Female, age: 11, weight: 38, height: 1.45 }); // ≈ 0.2099
   */
  estimate({ gender, age, weight, height }: BmiFatParams): number {
    check.gender(gender);
    check.age(age);
    check.positive(weight, 'weight (kg)');
    check.height(height);
    const bmi = weight / Math.pow(height, 2);
    if (gender === Gender.Female) {
      return (1.51 * bmi - 0.7 * age + 1.4) / 100;
    }
    return (1.51 * bmi - 0.7 * age - 3.6 + 1.4) / 100;
  }
}

/**
 * Estimates body fat percentage from BMI in adults.
 *
 * @see Deurenberg, Weststrate and Seidell (1991), Br J Nutr 65(2):105-114. {@link https://doi.org/10.1079/BJN19910073 | doi:10.1079/BJN19910073}
 *
 * @group From BMI
 *
 * @example
 * const estimator = new composition.fat.AdultBmiFatEstimator();
 * estimator.estimate({ gender: Gender.Male, age: 35, weight: 80, height: 1.8 }); // ≈ 0.2148
 */
export class AdultBmiFatEstimator implements BmiFatEstimator {
  /**
   * Estimates adult body fat from BMI, age and gender.
   *
   * @param params - gender, age in years, weight in kg, height in meters
   * @returns body fat percentage as a decimal
   *
   * @example
   * const estimator = new composition.fat.AdultBmiFatEstimator();
   * estimator.estimate({ gender: Gender.Male, age: 35, weight: 80, height: 1.8 }); // ≈ 0.2148
   */
  estimate({ gender, age, weight, height }: BmiFatParams): number {
    check.gender(gender);
    check.age(age);
    check.positive(weight, 'weight (kg)');
    check.height(height);
    const bmi = weight / Math.pow(height, 2);
    if (gender === Gender.Female) {
      return (1.2 * bmi + 0.23 * age - 5.4) / 100;
    }
    return (1.2 * bmi + 0.23 * age - 10.8 - 5.4) / 100;
  }
}

/**
 * Estimates body fat percentage from waist circumference and weight (YMCA formula).
 *
 * @param gender - biological sex used to select the regression coefficients
 * @param weight - weight in kg
 * @param waistCircumference - waist circumference in meters
 * @returns body fat percentage as a decimal
 *
 * @group From waist circumference
 *
 * @example
 * // gender, weight in kg, waist circumference in meters
 * composition.fat.waistFat(Gender.Male, 80, 0.85); // ≈ 0.1479
 */
export function waistFat(
  gender: Gender,
  weight: number,
  waistCircumference: number
): number {
  check.gender(gender);
  check.positive(weight, 'weight (kg)');
  check.circumference(waistCircumference, 'waistCircumference (m)');
  const weightLb = weight * 2.2;
  const waistCircumferenceInches = waistCircumference * 39.3701;
  if (gender === Gender.Female) {
    return (-76.76 + 4.15 * waistCircumferenceInches - 0.082 * weightLb) / weightLb;
  }
  return (-98.42 + 4.15 * waistCircumferenceInches - 0.082 * weightLb) / weightLb;
}