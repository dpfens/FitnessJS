/**
 * Body fat from body density (Siri, Brozek and population equations), from BMI, or from waist circumference.
 *
 * All results are **decimals**: 0.2 means 20% fat. **Not medical advice.** These are estimates with errors of several percentage points.
 *
 * ## Choosing a method
 *
 * | You have | Use |
 * |---|---|
 * | Body density, general adult | {@link SiriFatEstimator} or {@link BrozekFatEstimator} |
 * | Density, African American woman | {@link OrtizFatEstimator} |
 * | Density, African American man | {@link SchutteFatEstimator} or {@link WagnerFatEstimator} |
 * | Only height, weight, age | {@link AdultBmiFatEstimator}, {@link ChildBmiFatEstimator} |
 * | Only waist and weight | {@link waistFat} |
 *
 * At a density of 1.05 g/cc the equations give:
 *
 * | Siri | Brozek | Ortiz | Schutte | Wagner |
 * |---|---|---|---|---|
 * | 0.2143 | 0.2104 | 0.2329 | 0.2377 | 0.2386 |
 *
 * Density comes from {@link composition.density}.
 *
 * @module
 */
import * as check from '../validation.js';
import { Gender } from "../enums.js";

/**
 * A body density in g/cc, typically between 1.0 and 1.1.
 *
 * @example
 * const params: composition.fat.BodyDensityFatParams = { bd: 1.05 };
 * new SiriFatEstimator().estimate(params); // ≈ 0.2143
 */
export interface BodyDensityFatParams {
  /** body density in g/cc */
  bd: number;
}

/**
 * Common shape of the density-to-fat equations, so the population-specific one can be chosen at run time.
 *
 * @example
 * const equation: composition.fat.BodyDensityFatEstimator = new BrozekFatEstimator();
 * equation.estimate({ bd: 1.05 }); // ≈ 0.2104
 */
export interface BodyDensityFatEstimator {
  /**
   * Converts body density to body fat percentage.
   *
   * @returns body fat percentage as a decimal
   *
   * @example
   * const estimator = new composition.fat.SiriFatEstimator();
   * estimator.estimate({ bd: 1.07 }); // ≈ 0.1262
   */
  estimate(params: BodyDensityFatParams): number;
}

/**
 * Body fat from body density with the Brozek equation.
 *
 * ## Equation
 *
 * `fat = 4.57 / density − 4.142`
 *
 * ## Study population
 *
 * Based on a "reference man" body composition model, not a regression sample.
 *
 * ## Limitations
 *
 * Assumes fixed densities for fat and fat-free tissue, which vary with ancestry, age and training.
 *
 * ## Compared with alternatives
 *
 * Close to {@link SiriFatEstimator} in the middle of the range, and differs more for very lean or very fat people.
 *
 * ## Source
 *
 * Brožek et al. (1963), {@link https://doi.org/10.1111/j.1749-6632.1963.tb17079.x | Ann N Y Acad Sci 110:113–140}. **Unverified** against the paper.
 *
 * @example
 * new BrozekFatEstimator().estimate({ bd: 1.05 }); // ≈ 0.2104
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
   * estimator.estimate({ bd: 1.055 }); // ≈ 0.1898
   */
  estimate({ bd }: BodyDensityFatParams): number {
    check.inRange(bd, 0.8, 1.2, 'body density (g/cc)');
    return 4.57 / bd - 4.142;
  }
}

/**
 * Body fat from body density for African American women (Ortiz).
 *
 * ## Equation
 *
 * `fat = 4.832 / density − 4.369`
 *
 * ## Study population
 *
 * Black and white women; this form is for African American women.
 *
 * ## Limitations
 *
 * Women only.
 *
 * ## Source
 *
 * Ortiz et al. (1992), *Am J Clin Nutr* 55:8–13. **Unverified** against the paper.
 *
 * @example
 * new OrtizFatEstimator().estimate({ bd: 1.05 }); // ≈ 0.2329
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
   * estimator.estimate({ bd: 1.055 }); // ≈ 0.2111
   */
  estimate({ bd }: BodyDensityFatParams): number {
    check.inRange(bd, 0.8, 1.2, 'body density (g/cc)');
    return 4.832 / bd - 4.369;
  }
}

/**
 * Body fat from body density for African American men (Schutte).
 *
 * ## Equation
 *
 * `fat = 4.374 / density − 3.928`
 *
 * ## Study population
 *
 * Young Black men (unverified).
 *
 * ## Limitations
 *
 * Men only.
 *
 * ## Compared with alternatives
 *
 * {@link WagnerFatEstimator} is a later equation for the same group.
 *
 * ## Source
 *
 * Schutte et al. (1984), *J Appl Physiol* 56(6). **Unverified** against the paper.
 *
 * @example
 * new SchutteFatEstimator().estimate({ bd: 1.06 }); // ≈ 0.1984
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
   * estimator.estimate({ bd: 1.055 }); // ≈ 0.218
   */
  estimate({ bd }: BodyDensityFatParams): number {
    check.inRange(bd, 0.8, 1.2, 'body density (g/cc)');
    return 4.374 / bd - 3.928;
  }
}

/**
 * Body fat from body density with the Siri equation, the most widely used conversion.
 *
 * ## Equation
 *
 * `fat = 4.95 / density − 4.5`
 *
 * ## Study population
 *
 * A two-compartment model (fat density 0.9, fat-free 1.1 g/cc), not a regression sample.
 *
 * ## Limitations
 *
 * Less accurate where fat-free density differs from 1.1 g/cc, as in children, older people and many Black adults.
 *
 * ## Source
 *
 * Siri (1961), in *Techniques for Measuring Body Composition*, pp. 224–244. **Unverified** against the book.
 *
 * @example
 * new SiriFatEstimator().estimate({ bd: 1.05 }); // ≈ 0.2143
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
   * estimator.estimate({ bd: 1.055 }); // ≈ 0.1919
   */
  estimate({ bd }: BodyDensityFatParams): number {
    check.inRange(bd, 0.8, 1.2, 'body density (g/cc)');
    return 4.95 / bd - 4.5;
  }
}

/**
 * Body fat from body density for African American men (Wagner and Heyward).
 *
 * ## Equation
 *
 * `fat = 4.86 / density − 4.39`
 *
 * ## Study population
 *
 * Black men, validated against a multicompartment model (unverified).
 *
 * ## Limitations
 *
 * Men only.
 *
 * ## Source
 *
 * Wagner and Heyward (2001), *J Appl Physiol* 90:649–656. **Unverified** against the paper.
 *
 * @example
 * new WagnerFatEstimator().estimate({ bd: 1.06 }); // ≈ 0.1949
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
   * estimator.estimate({ bd: 1.055 }); // ≈ 0.2166
   */
  estimate({ bd }: BodyDensityFatParams): number {
    check.inRange(bd, 0.8, 1.2, 'body density (g/cc)');
    return 4.86 / bd - 4.39;
  }
}

/**
 * Sex, age, weight (kg) and height (m), for estimating body fat from BMI.
 *
 * @example
 * const params: composition.fat.BmiFatParams = { gender: Gender.Male, age: 40, weight: 80, height: 1.78 };
 * new AdultBmiFatEstimator().estimate(params); // ≈ 0.233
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
 * Common shape of the BMI-based body fat equations; pick the child or adult one by age.
 *
 * @example
 * const age: number = 10;
 * const equation: composition.fat.BmiFatEstimator = age < 16 ? new ChildBmiFatEstimator() : new AdultBmiFatEstimator();
 * equation.estimate({ gender: Gender.Female, age, weight: 33, height: 1.38 }); // ≈ 0.2057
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
 * Children's body fat from BMI, age and sex (Deurenberg).
 *
 * ## Equation
 *
 * `%fat = 1.51 × BMI − 0.70 × age − 3.6 × sex + 1.4`, sex 1 for boys and 0 for girls.
 *
 * ## Study population
 *
 * Dutch children up to 15 years (unverified).
 *
 * ## Limitations
 *
 * BMI cannot tell muscle from fat; errors for one child can be large.
 *
 * ## Source
 *
 * Deurenberg, Weststrate and Seidell (1991), {@link https://doi.org/10.1079/BJN19910073 | Br J Nutr 65:105–114}. **Unverified** against the paper.
 *
 * @example
 * new ChildBmiFatEstimator().estimate({ gender: Gender.Male, age: 10, weight: 33, height: 1.38 }); // ≈ 0.1697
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
 * Adult body fat from BMI, age and sex (Deurenberg).
 *
 * ## Equation
 *
 * `%fat = 1.20 × BMI + 0.23 × age − 10.8 × sex − 5.4`, sex 1 for men and 0 for women.
 *
 * ## Study population
 *
 * Dutch adults (unverified).
 *
 * ## Limitations
 *
 * Overestimates muscular people; accuracy differs between ethnic groups.
 *
 * ## Compared with alternatives
 *
 * A skinfold or density method measures more than body size does.
 *
 * ## Source
 *
 * Deurenberg, Weststrate and Seidell (1991), {@link https://doi.org/10.1079/BJN19910073 | Br J Nutr 65:105–114}. **Unverified** against the paper.
 *
 * @example
 * new AdultBmiFatEstimator().estimate({ gender: Gender.Male, age: 40, weight: 80, height: 1.78 }); // ≈ 0.233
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
 * Body fat from waist circumference and body weight, using the YMCA equation.
 *
 * `fat = (4.15 × waist(in) − 0.082 × weight(lb) − k) / weight(lb)`, with k = 98.42 for men and 76.76 for women. Inputs are metric and converted internally (1 kg taken as 2.2 lb).
 *
 * Quick but rough: it cannot tell muscle from fat, and unusual proportions can give values below 0.
 *
 * **Unverified:** no primary publication for the YMCA equation was checked.
 *
 * @param gender - Selects the constant.
 * @param weight - Body weight in kg.
 * @param waistCircumference - Waist in meters.
 * @returns Body fat as a decimal.
 *
 * @example
 * waistFat(Gender.Male, 80, 0.85); // ≈ 0.1479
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