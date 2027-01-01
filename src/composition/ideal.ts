/**
 * Ideal body weight and proportions from height.
 *
 * @module
 */
import * as check from '../validation.js';
import { Gender } from "../enums.js";

/** Inches by which `height` exceeds `baseline` (both in meters); negative if shorter. */
function inchesOverFt(height: number, baseline: number): number {
  return (height - baseline) * 39.3701;
}

/**
 * Inputs for ideal body weight formulas.
 *
 * @group Ideal body weight
 */
export interface IdealWeightParams {
  /** Biological sex, which selects the regression coefficients. */
  gender: Gender;
  /** Height in meters. */
  height: number;
}

/**
 * Estimator interface for ideal body weight estimation formulas.
 *
 * @group Ideal body weight
 */
export interface IdealWeightEstimator {
  /**
   * Estimates ideal body weight.
   *
   * @param params - gender and height in meters
   * @returns ideal weight in kg
   */
  estimate(params: IdealWeightParams): number;
}

/**
 * G. Hamwi (1964)
 *
 * @remarks
 * Height in meters, result in kg. Adjusts a base weight for each inch above 5 feet.
 *
 * @group Ideal body weight
 */
export class HamwiEstimator implements IdealWeightEstimator {
  /**
   * @param height - height in meters
   * @returns ideal weight in kg
   */
  estimate({ gender, height }: IdealWeightParams): number {
    check.gender(gender);
    check.height(height);
    const inchesOver5Ft = inchesOverFt(height, 1.524);
    if (gender === Gender.Female) {
      return 45.5 + 2.2 * inchesOver5Ft;
    }
    return 48 + 2.7 * inchesOver5Ft;
  }
}

/**
 * B. Devine (1974)
 *
 * @remarks
 * Height in meters, result in kg. Adjusts a base weight for each inch above 5 feet.
 *
 * @group Ideal body weight
 */
export class DevineEstimator implements IdealWeightEstimator {
  /**
   * @param height - height in meters
   * @returns ideal weight in kg
   */
  estimate({ gender, height }: IdealWeightParams): number {
    check.gender(gender);
    check.height(height);
    const inchesOver5Ft = inchesOverFt(height, 1.524);
    if (gender === Gender.Female) {
      return 45.5 + 2.3 * inchesOver5Ft;
    }
    return 50 + 2.3 * inchesOver5Ft;
  }
}

/**
 * J. Robinson et al. (1983)
 *
 * @remarks
 * Height in meters, result in kg. Adjusts a base weight for each inch above 5 feet.
 *
 * @group Ideal body weight
 */
export class RobinsonEstimator implements IdealWeightEstimator {
  /**
   * @param height - height in meters
   * @returns ideal weight in kg
   */
  estimate({ gender, height }: IdealWeightParams): number {
    check.gender(gender);
    check.height(height);
    const inchesOver5Ft = inchesOverFt(height, 1.524);
    if (gender === Gender.Female) {
      return 49 + 1.7 * inchesOver5Ft;
    }
    return 52 + 1.9 * inchesOver5Ft;
  }
}

/**
 * D. Miller (1983)
 *
 * @remarks
 * Height in meters, result in kg. Adjusts a base weight for each inch above 5 feet.
 *
 * @group Ideal body weight
 */
export class MillerEstimator implements IdealWeightEstimator {
  /**
   * @param height - height in meters
   * @returns ideal weight in kg
   */
  estimate({ gender, height }: IdealWeightParams): number {
    check.gender(gender);
    check.height(height);
    const inchesOver5Ft = inchesOverFt(height, 1.524);
    if (gender === Gender.Female) {
      return 53.1 + 1.36 * inchesOver5Ft;
    }
    return 56.2 + 1.41 * inchesOver5Ft;
  }
}

/**
 * H. Lemmens et al. (2005). Gender-independent; `gender` is ignored.
 *
 * @group Ideal body weight
 */
export class LemmensEstimator implements IdealWeightEstimator {
  /**
   * @param height - height in meters
   * @returns ideal weight in kg
   */
  estimate({ height }: IdealWeightParams): number {
    check.height(height);
    return 22 * Math.pow(height, 2);
  }
}

/**
 * Context class for ideal body weight calculations.
 * Delegates to a pluggable IdealWeightEstimator.
 *
 * @group Ideal body weight
 */
export class Ideal {
  private Estimator: IdealWeightEstimator;
  private params: IdealWeightParams;

  /**
   * @param Estimator - ideal weight formula to apply
   * @param gender - biological sex
   * @param height - height in meters
   */
  constructor(Estimator: IdealWeightEstimator, gender: Gender, height: number) {
    this.Estimator = Estimator;
    this.params = { gender, height };
  }

  /**
   * Replaces the ideal weight formula.
   *
   * @param Estimator - formula to use from now on
   */
  setEstimator(Estimator: IdealWeightEstimator): void {
    this.Estimator = Estimator;
  }

  /**
   * @returns ideal weight in kg, using the current Estimator
   */
  estimate(): number {
    return this.Estimator.estimate(this.params);
  }
}

/**
 * Estimates an athlete's ideal weight based on height.
 * H. Willoughby.
 *
 * @param height - height in meters
 * @returns estimated weight in lb
 *
 * @group Ideal proportions
 */
export function willoughbyWeight(height: number): number {
  check.height(height);
  const heightInches = height * 39.3701;
  const heightCubed = Math.pow(heightInches, 3);
  return heightCubed / 1906;
}

/**
 * Estimates an athlete's ideal waist size based on height.
 * H. Willoughby.
 *
 * @param height - height in meters
 * @returns estimated waist in inches
 *
 * @group Ideal proportions
 */
export function willoughbyWaist(height: number): number {
  check.height(height);
  const heightInches = height * 39.3701;
  return heightInches * 0.4584;
}