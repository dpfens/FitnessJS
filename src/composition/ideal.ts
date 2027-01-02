/**
 * Ideal body weight from height, with the Hamwi, Devine, Robinson, Miller and Lemmens formulas and Willoughby's proportions.
 *
 * "Ideal" weight here is a reference figure from a formula, not a health target for a particular person. **Not medical advice;** do not use these figures to set a diet or a drug dose without a qualified professional.
 *
 * ## Choosing a formula
 *
 * | Formula | Uses sex | Typical use | Man, 1.78 m | Woman, 1.65 m |
 * |---|---|---|---|---|
 * | {@link HamwiEstimator} | yes | Quick clinical rule of thumb | 75.21 kg | 56.41 kg |
 * | {@link DevineEstimator} | yes | Drug dosing | 73.18 kg | 56.91 kg |
 * | {@link RobinsonEstimator} | yes | Revision of Devine | 71.15 kg | 57.43 kg |
 * | {@link MillerEstimator} | yes | Revision with a shallower slope | 70.41 kg | 59.85 kg |
 * | {@link LemmensEstimator} | no | BMI of 22, any height | 69.7 kg | 59.89 kg |
 *
 * The first four start from a base weight at 5 feet (1.524 m) and add a fixed amount per inch, so they are extrapolations for people shorter than that. None accounts for muscle mass or frame size. For a range rather than a point, Lemmens at several BMI values may be more useful.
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
 * What every ideal body weight formula needs: sex and height in meters. Weight is not an input, because these formulas predict it.
 *
 * @example
 * const params: composition.ideal.IdealWeightParams = { gender: Gender.Male, height: 1.78 };
 * new DevineEstimator().estimate(params); // ≈ 73.18
 */
export interface IdealWeightParams {
  /** Biological sex, which selects the regression coefficients. */
  gender: Gender;
  /** Height in meters. */
  height: number;
}

/**
 * Common shape of the ideal body weight formulas, so that one can be swapped for another in {@link Ideal}.
 *
 * Implement it to plug in your own formula.
 *
 * @example
 * const bmi24: composition.ideal.IdealWeightEstimator = { estimate: ({ height }) => 24 * height ** 2 };
 * new Ideal(bmi24, Gender.Male, 1.78).estimate(); // ≈ 76.04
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
   * estimator.estimate({ gender: Gender.Female, height: 1.65 }); // ≈ 56.91
   */
  estimate(params: IdealWeightParams): number;
}

/**
 * Ideal body weight by the Hamwi rule: a base weight at 5 feet plus a fixed amount per additional inch.
 *
 * ## Equation
 *
 * - Men: `48 kg + 2.7 kg × inches over 5 ft`
 * - Women: `45.5 kg + 2.2 kg × inches over 5 ft`
 *
 * ## Study population
 *
 * Not a fitted study as far as known; it was published as a clinical rule of thumb for diabetes diet planning.
 *
 * ## Limitations
 *
 * - Extrapolates below 5 feet.
 * - Steepest slope for men of the formulas here, so it reads high for tall men.
 *
 * ## Compared with alternatives
 *
 * For a 1.78 m man: 75.21 kg, against 73.18 kg from {@link DevineEstimator}.
 *
 * ## Source
 *
 * G. J. Hamwi (1964), in *Diabetes Mellitus: Diagnosis and Treatment*, American Diabetes Association. **Unverified:** the constants come from this library's code and were not checked against the source.
 *
 * @example
 * new HamwiEstimator().estimate({ gender: Gender.Male, height: 1.78 }); // ≈ 75.21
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
   * estimator.estimate({ gender: Gender.Male, height: 1.8 }); // ≈ 77.34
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
 * Ideal body weight by the Devine formula, the figure commonly used when calculating drug doses.
 *
 * ## Equation
 *
 * - Men: `50 kg + 2.3 kg × inches over 5 ft`
 * - Women: `45.5 kg + 2.3 kg × inches over 5 ft`
 *
 * ## Study population
 *
 * Not derived from a study sample as far as known; it was proposed while discussing gentamicin dosing.
 *
 * ## Limitations
 *
 * - Extrapolates below 5 feet and ignores age, frame and muscle.
 * - Dosing protocols often add their own adjustments; this returns only the base formula.
 *
 * ## Compared with alternatives
 *
 * {@link RobinsonEstimator} and {@link MillerEstimator} were proposed as revisions with shallower slopes.
 *
 * ## Source
 *
 * B. J. Devine (1974), *Drug Intelligence and Clinical Pharmacy* 8:650–655. **Unverified** against the paper.
 *
 * @example
 * new DevineEstimator().estimate({ gender: Gender.Female, height: 1.65 }); // ≈ 56.91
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
   * estimator.estimate({ gender: Gender.Male, height: 1.8 }); // ≈ 74.99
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
 * Ideal body weight by the Robinson formula, a revision of Devine with a higher base and shallower slope.
 *
 * ## Equation
 *
 * - Men: `52 kg + 1.9 kg × inches over 5 ft`
 * - Women: `49 kg + 1.7 kg × inches over 5 ft`
 *
 * ## Study population
 *
 * Fitted to published height and weight reference data rather than a new sample (unverified).
 *
 * ## Limitations
 *
 * Extrapolates below 5 feet; ignores age, frame and muscle.
 *
 * ## Compared with alternatives
 *
 * Reads above {@link DevineEstimator} at 5 feet and below it for tall people.
 *
 * ## Source
 *
 * Robinson et al. (1983), *American Journal of Hospital Pharmacy* 40:1016–1019. **Unverified** against the paper.
 *
 * @example
 * new RobinsonEstimator().estimate({ gender: Gender.Male, height: 1.78 }); // ≈ 71.15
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
   * estimator.estimate({ gender: Gender.Male, height: 1.8 }); // ≈ 72.65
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
 * Ideal body weight by the Miller formula, which has the highest base weight and shallowest slope of the height-per-inch rules.
 *
 * ## Equation
 *
 * - Men: `56.2 kg + 1.41 kg × inches over 5 ft`
 * - Women: `53.1 kg + 1.36 kg × inches over 5 ft`
 *
 * ## Study population
 *
 * Not documented.
 *
 * ## Limitations
 *
 * Reads high for short people and low for very tall people relative to the other formulas.
 *
 * ## Compared with alternatives
 *
 * For a 1.65 m woman: 59.85 kg, against 56.91 kg from {@link DevineEstimator}.
 *
 * ## Source
 *
 * D. R. Miller (1983), a letter in *American Journal of Hospital Pharmacy* 40. **Unverified.**
 *
 * @example
 * new MillerEstimator().estimate({ gender: Gender.Female, height: 1.65 }); // ≈ 59.85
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
   * estimator.estimate({ gender: Gender.Male, height: 1.8 }); // ≈ 71.52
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
 * Ideal body weight as a BMI of 22, the same for men and women.
 *
 * ## Equation
 *
 * `weight = 22 × height²`, with height in meters. `gender` is accepted but ignored.
 *
 * ## Study population
 *
 * A proposed simplification rather than a regression on a sample.
 *
 * ## Limitations
 *
 * - Inherits the weaknesses of BMI: muscle and fat are not distinguished.
 * - Intended for adults.
 *
 * ## Compared with alternatives
 *
 * Unlike the per-inch formulas it has no 5-foot baseline, so it behaves sensibly for short adults.
 *
 * ## Source
 *
 * Lemmens, Brodsky and Bernstein (2005), *Obesity Surgery* 15:1082–1083. **Unverified** against the paper.
 *
 * @example
 * new LemmensEstimator().estimate({ gender: Gender.Male, height: 1.78 }); // ≈ 69.7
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
   * estimator.estimate({ gender: Gender.Male, height: 1.8 }); // 71.28
   */
  estimate({ height }: IdealWeightParams): number {
    check.height(height);
    return 22 * Math.pow(height, 2);
  }
}

/**
 * Holds one person's sex and height and estimates ideal body weight with whichever formula you give it.
 *
 * Use it to compare formulas for the same person without repeating the inputs. Create with a formula, call `estimate()`, and change formula with `setEstimator()`.
 *
 * @example
 * const ideal = new Ideal(new DevineEstimator(), Gender.Male, 1.78);
 * ideal.estimate(); // ≈ 73.18
 * ideal.setEstimator(new MillerEstimator());
 * ideal.estimate(); // ≈ 70.41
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
   * ideal.estimate(); // ≈ 77.34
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
   * ideal.estimate(); // ≈ 74.99
   */
  estimate(): number {
    return this.Estimator.estimate(this.params);
  }
}

/**
 * Willoughby's ideal body weight for a strength athlete, from height alone.
 *
 * `weight (lb) = height (in)³ / 1906`, converted to kilograms. Meant as a physique goal for trained lifters, not a health standard.
 *
 * **Unverified:** attributed to David P. Willoughby; the original publication was not checked.
 *
 * @param height - Height in meters.
 * @returns Weight in kilograms.
 * @throws {RangeError} If height is outside 0.3 to 3 m.
 *
 * @example
 * willoughbyWeight(1.78); // ≈ 81.9
 */
export function willoughbyWeight(height: number): number {
  check.height(height);
  const heightInches = height * 39.3701;
  const heightCubed = Math.pow(heightInches, 3);
  // The published formula gives pounds.
  return (heightCubed / 1906) * 0.45359237;
}

/**
 * Willoughby's ideal waist size, as a fixed fraction of height.
 *
 * `waist = 0.4584 × height`, so the result is in the same unit as the input (meters here). Compare with the measured waist, or see {@link composition.indices.whtr | waist-to-height ratio}.
 *
 * **Unverified:** attributed to David P. Willoughby; the original publication was not checked.
 *
 * @param height - Height in meters.
 * @returns Waist circumference in meters.
 *
 * @example
 * willoughbyWaist(1.78); // ≈ 0.816
 */
export function willoughbyWaist(height: number): number {
  check.height(height);
  // A ratio of height, so it holds in any length unit.
  return height * 0.4584;
}