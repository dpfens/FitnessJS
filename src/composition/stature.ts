/**
 * Estimate living stature from a femur or a complete skeleton, and stride length from height.
 *
 * ## Choosing a method
 *
 * | You have | Use |
 * |---|---|
 * | A femur, American White | {@link AmericanWhiteStatureEstimator} |
 * | A femur, American Black | {@link AmericanBlackStatureEstimator} |
 * | A complete skeleton (Fully method height) | {@link universalStature} |
 * | A living person's height, and want stride length | {@link strideLength} |
 *
 * The anatomical method uses the whole skeleton and is generally preferred when available. Forensic estimates carry a range of several centimeters that these functions do not return.
 *
 * @module
 */
import * as check from '../validation.js';
import { Gender } from "../enums.js";

/**
 * Sex and femur length in meters, for the Trotter–Gleser equations.
 *
 * @example
 * const params: composition.stature.FemurStatureParams = { gender: Gender.Male, femurLength: 0.45 };
 * new AmericanWhiteStatureEstimator().estimate(params); // ≈ 1.7
 */
export interface FemurStatureParams {
  /** Biological sex, which selects the regression coefficients. */
  gender: Gender;
  /** Femur length in meters. */
  femurLength: number;
}

/**
 * Common shape of the femur-length stature equations, one per reference population.
 *
 * @example
 * const equation: composition.stature.FemurStatureEstimator = new AmericanBlackStatureEstimator();
 * equation.estimate({ gender: Gender.Female, femurLength: 0.43 }); // ≈ 1.58
 */
export interface FemurStatureEstimator {
  /**
   * Estimates stature from femur length.
   *
   * @param params - gender and femur length in meters
   * @returns stature in meters
   *
   * @example
   * const estimator = new composition.stature.AmericanWhiteStatureEstimator();
   * estimator.estimate({ gender: Gender.Female, femurLength: 0.43 }); // ≈ 1.6
   */
  estimate(params: FemurStatureParams): number;
}

/**
 * Stature from femur length for American White individuals (Trotter and Gleser).
 *
 * ## Equation
 *
 * Femur in cm (pass meters):
 * - Men: `2.32 × femur + 65.53`
 * - Women: `2.47 × femur + 54.10`
 *
 * ## Study population
 *
 * Mid-twentieth-century American war dead (men) and an anatomical collection (women).
 *
 * ## Limitations
 *
 * Body proportions have changed since; not for other populations. Femur length must be 0.1 to 0.8 m.
 *
 * ## Source
 *
 * Trotter and Gleser (1952), *Am J Phys Anthropol* 10:463–514, and (1958) 16:79–123. **Unverified** against the papers.
 *
 * @example
 * new AmericanWhiteStatureEstimator().estimate({ gender: Gender.Male, femurLength: 0.45 }); // ≈ 1.7
 */
export class AmericanWhiteStatureEstimator implements FemurStatureEstimator {
  /**
   * Estimates stature from femur length for the American White population.
   *
   * @param params - gender and femur length in meters
   * @returns stature in meters
   *
   * @example
   * const estimator = new composition.stature.AmericanWhiteStatureEstimator();
   * estimator.estimate({ gender: Gender.Male, femurLength: 0.47 }); // ≈ 1.75
   */
  estimate({ gender, femurLength }: FemurStatureParams): number {
    check.gender(gender);
    const femurCm = check.inRange(femurLength, 0.1, 0.8, 'femurLength (m)') * 100;
    if (gender === Gender.Female) {
      return (2.47 * femurCm + 54.1) / 100;
    }
    return (2.32 * femurCm + 65.53) / 100;
  }
}

/**
 * Stature from femur length for American Black individuals (Trotter and Gleser).
 *
 * ## Equation
 *
 * Femur in cm (pass meters):
 * - Men: `2.10 × femur + 72.22`
 * - Women: `2.28 × femur + 59.76`
 *
 * ## Study population
 *
 * Mid-twentieth-century American war dead (men) and an anatomical collection (women).
 *
 * ## Limitations
 *
 * Same caveats as {@link AmericanWhiteStatureEstimator}.
 *
 * ## Source
 *
 * Trotter and Gleser (1952), *Am J Phys Anthropol* 10:463–514, and (1958) 16:79–123. **Unverified** against the papers.
 *
 * @example
 * new AmericanBlackStatureEstimator().estimate({ gender: Gender.Male, femurLength: 0.45 }); // ≈ 1.67
 */
export class AmericanBlackStatureEstimator implements FemurStatureEstimator {
  /**
   * Estimates stature from femur length for the American Black population.
   *
   * @param params - gender and femur length in meters
   * @returns stature in meters
   *
   * @example
   * const estimator = new composition.stature.AmericanBlackStatureEstimator();
   * estimator.estimate({ gender: Gender.Male, femurLength: 0.47 }); // ≈ 1.71
   */
  estimate({ gender, femurLength }: FemurStatureParams): number {
    check.gender(gender);
    const femurCm = check.inRange(femurLength, 0.1, 0.8, 'femurLength (m)') * 100;
    if (gender === Gender.Female) {
      return (2.28 * femurCm + 59.76) / 100;
    }
    return (2.1 * femurCm + 72.22) / 100;
  }
}

/**
 * Living stature from a skeletal height measured by the anatomical (Fully) method, corrected for soft tissue and age (Raxter).
 *
 * `stature (cm) = 1.009 × skeletal height (cm) − 0.0426 × age + 12.1`
 *
 * The first argument is the **summed skeletal height**, not a living height. Raxter et al. found the soft tissue correction in Fully's 1956 method (10.5 cm) smaller than in their sample (12.4 cm).
 *
 * Source: Raxter, Auerbach and Ruff (2006), *Am J Phys Anthropol* 130:374–384; see the {@link https://digital.library.txstate.edu/bitstream/handle/10877/4055/fulltext.pdf | thesis copy}. **Unverified** here.
 *
 * @param height - Skeletal height in meters.
 * @param age - Age at death in years.
 * @returns Living stature in meters.
 *
 * @example
 * universalStature(1.6, 40); // ≈ 1.72
 */
export function universalStature(height: number, age: number): number {
  check.height(height, 'skeletal height (m)');
  check.age(age);
  return (1.009 * height * 100 - 0.0426 * age + 12.1) / 100;
}

/**
 * Rough step length from height, as used by pedometers: `0.415 × height` for men, `0.413 × height` for women.
 *
 * This approximates one **step** at a walking pace; running steps are longer and depend on speed. Measure it if accuracy matters.
 *
 * **Unverified:** a common rule of thumb with no primary source identified.
 *
 * @param gender - Selects the factor.
 * @param height - Height in meters.
 * @returns Length in meters.
 *
 * @example
 * strideLength(Gender.Male, 1.78); // 0.7387
 */
export function strideLength(gender: Gender, height: number): number {
  check.gender(gender);
  check.height(height);
  const heightCm = height * 100;
  const factor = gender === Gender.Female ? 0.413 : 0.415;
  return (factor * heightCm) / 100;
}