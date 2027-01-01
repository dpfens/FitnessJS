/**
 * Living stature from skeletal measurements, and stride length from height.
 *
 * @module
 */
import * as check from '../validation.js';
import { Gender } from "../enums.js";

/**
 * Inputs for estimating stature from femur length.
 *
 * @group Stature
 */
export interface FemurStatureParams {
  /** Biological sex, which selects the regression coefficients. */
  gender: Gender;
  /** Femur length in meters. */
  femurLength: number;
}

/**
 * Estimator interface for ancestry-specific stature estimation
 * from femur length (Trotter and Gleser 1952, 1958).
 *
 * @group Stature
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
   * estimator.estimate({ gender: Gender.Female, femurLength: 0.43 }); // ≈ 1.6031 (height in meters)
   */
  estimate(params: FemurStatureParams): number;
}

/**
 * Trotter & Gleser regression for American White population
 *
 * @see Trotter and Gleser (1952), Am J Phys Anthropol 10(4):463-514.
 * @see Trotter and Gleser (1958), Am J Phys Anthropol 16(1):79-123.
 *
 * @group Stature
 *
 * @example
 * const estimator = new composition.stature.AmericanWhiteStatureEstimator();
 * estimator.estimate({ gender: Gender.Male, femurLength: 0.47 }); // ≈ 1.7457 (height in meters)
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
   * estimator.estimate({ gender: Gender.Male, femurLength: 0.47 }); // ≈ 1.7457 (height in meters)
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
 * Trotter & Gleser regression for American Black population
 *
 * @see Trotter and Gleser (1952), Am J Phys Anthropol 10(4):463-514.
 * @see Trotter and Gleser (1958), Am J Phys Anthropol 16(1):79-123.
 *
 * @group Stature
 *
 * @example
 * const estimator = new composition.stature.AmericanBlackStatureEstimator();
 * estimator.estimate({ gender: Gender.Male, femurLength: 0.47 }); // ≈ 1.7092 (height in meters)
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
   * estimator.estimate({ gender: Gender.Male, femurLength: 0.47 }); // ≈ 1.7092 (height in meters)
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
 * Estimates stature using the age- and soft-tissue-corrected "universal" formula.
 *
 * Raxter et al. (2006) noted a discrepancy between the average soft tissue
 * correction factor of Fully's 1956 sample (10.5 cm) and their own (12.4 cm).
 * They devised new equations to correct for this soft tissue factor
 * discrepancy, as well as for the gradual effects of age on stature.
 *
 * @see https://digital.library.txstate.edu/bitstream/handle/10877/4055/fulltext.pdf
 * @param height - skeletal height in meters
 * @param age - age in years
 * @returns estimated living stature in meters
 *
 * @see Raxter, Auerbach and Ruff (2006), Am J Phys Anthropol 130(3):374-384.
 *
 * @group Stature
 *
 * @example
 * // skeletal height in meters, age in years
 * composition.stature.universalStature(1.62, 45); // ≈ 1.7364 (living height in meters)
 */
export function universalStature(height: number, age: number): number {
  check.height(height, 'skeletal height (m)');
  check.age(age);
  return (1.009 * height * 100 - 0.0426 * age + 12.1) / 100;
}

/**
 * Estimates stride length from height and gender.
 *
 * @param gender - biological sex used to select the stride factor
 * @param height - height in meters
 * @returns estimated stride length in meters
 *
 * @group Stride length
 *
 * @example
 * composition.stature.strideLength(Gender.Female, 1.65); // ≈ 0.6815 (meters)
 */
export function strideLength(gender: Gender, height: number): number {
  check.gender(gender);
  check.height(height);
  const heightCm = height * 100;
  const factor = gender === Gender.Female ? 0.413 : 0.415;
  return (factor * heightCm) / 100;
}