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
   *
   * @example
   * const estimator = new composition.ideal.DevineEstimator();
   * estimator.estimate({ gender: Gender.Female, height: 1.65 }); // ≈ 56.91 (kg)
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
 *
 * @example
 * const estimator = new composition.ideal.HamwiEstimator();
 * estimator.estimate({ gender: Gender.Male, height: 1.8 }); // ≈ 77.34 (kg)
 */
export class HamwiEstimator implements IdealWeightEstimator {
  /**
   * Estimates ideal body weight from height and sex with the Hamwi formula.
   *
   * @param height - height in meters
   * @returns ideal weight in kg
   *
   * @example
   * const estimator = new composition.ideal.HamwiEstimator();
   * estimator.estimate({ gender: Gender.Male, height: 1.8 }); // ≈ 77.34 (kg)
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
 *
 * @example
 * const estimator = new composition.ideal.DevineEstimator();
 * estimator.estimate({ gender: Gender.Male, height: 1.8 }); // ≈ 74.99 (kg)
 */
export class DevineEstimator implements IdealWeightEstimator {
  /**
   * Estimates ideal body weight from height and sex with the Devine formula.
   *
   * @param height - height in meters
   * @returns ideal weight in kg
   *
   * @example
   * const estimator = new composition.ideal.DevineEstimator();
   * estimator.estimate({ gender: Gender.Male, height: 1.8 }); // ≈ 74.99 (kg)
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
 *
 * @example
 * const estimator = new composition.ideal.RobinsonEstimator();
 * estimator.estimate({ gender: Gender.Male, height: 1.8 }); // ≈ 72.65 (kg)
 */
export class RobinsonEstimator implements IdealWeightEstimator {
  /**
   * Estimates ideal body weight from height and sex with the Robinson formula.
   *
   * @param height - height in meters
   * @returns ideal weight in kg
   *
   * @example
   * const estimator = new composition.ideal.RobinsonEstimator();
   * estimator.estimate({ gender: Gender.Male, height: 1.8 }); // ≈ 72.65 (kg)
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
 *
 * @example
 * const estimator = new composition.ideal.MillerEstimator();
 * estimator.estimate({ gender: Gender.Male, height: 1.8 }); // ≈ 71.52 (kg)
 */
export class MillerEstimator implements IdealWeightEstimator {
  /**
   * Estimates ideal body weight from height and sex with the Miller formula.
   *
   * @param height - height in meters
   * @returns ideal weight in kg
   *
   * @example
   * const estimator = new composition.ideal.MillerEstimator();
   * estimator.estimate({ gender: Gender.Male, height: 1.8 }); // ≈ 71.52 (kg)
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
 *
 * @example
 * const estimator = new composition.ideal.LemmensEstimator();
 * estimator.estimate({ gender: Gender.Male, height: 1.8 }); // ≈ 71.28 (kg)
 */
export class LemmensEstimator implements IdealWeightEstimator {
  /**
   * Estimates ideal body weight from height alone with the Lemmens formula.
   *
   * @param height - height in meters
   * @returns ideal weight in kg
   *
   * @example
   * const estimator = new composition.ideal.LemmensEstimator();
   * estimator.estimate({ gender: Gender.Male, height: 1.8 }); // ≈ 71.28 (kg)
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
 *
 * @example
 * const ideal = new composition.ideal.Ideal(new composition.ideal.DevineEstimator(), Gender.Male, 1.8);
 * ideal.estimate(); // ≈ 74.99 (kg)
 */
export class Ideal {
  private Estimator: IdealWeightEstimator;
  private params: IdealWeightParams;

  /**
   * @param Estimator - ideal weight formula to apply
   * @param gender - biological sex
   * @param height - height in meters
   *
   * @example
   * const ideal = new composition.ideal.Ideal(new composition.ideal.DevineEstimator(), Gender.Male, 1.8);
   */
  constructor(Estimator: IdealWeightEstimator, gender: Gender, height: number) {
    this.Estimator = Estimator;
    this.params = { gender, height };
  }

  /**
   * Replaces the ideal weight formula.
   *
   * @param Estimator - formula to use from now on
   *
   * @example
   * const ideal = new composition.ideal.Ideal(new composition.ideal.DevineEstimator(), Gender.Male, 1.8);
   * ideal.setEstimator(new composition.ideal.HamwiEstimator());
   * ideal.estimate(); // ≈ 77.34 (kg)
   */
  setEstimator(Estimator: IdealWeightEstimator): void {
    this.Estimator = Estimator;
  }

  /**
   * Estimates ideal body weight with the current formula.
   *
   * @returns ideal weight in kg, using the current Estimator
   *
   * @example
   * const ideal = new composition.ideal.Ideal(new composition.ideal.DevineEstimator(), Gender.Male, 1.8);
   * ideal.estimate(); // ≈ 74.99 (kg)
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
 * @returns estimated weight in kg
 *
 * @group Ideal proportions
 *
 * @example
 * composition.ideal.willoughbyWeight(1.8); // ≈ 84.68 (kg, for a height of 1.8 m)
 */
export function willoughbyWeight(height: number): number {
  check.height(height);
  const heightInches = height * 39.3701;
  const heightCubed = Math.pow(heightInches, 3);
  // The published formula gives pounds.
  return (heightCubed / 1906) * 0.45359237;
}

/**
 * Estimates an athlete's ideal waist size based on height.
 * H. Willoughby.
 *
 * @param height - height in meters
 * @returns estimated waist circumference in meters
 *
 * @group Ideal proportions
 *
 * @example
 * composition.ideal.willoughbyWaist(1.8); // ≈ 0.8251 (meters, for a height of 1.8 m)
 */
export function willoughbyWaist(height: number): number {
  check.height(height);
  // A ratio of height, so it holds in any length unit.
  return height * 0.4584;
}