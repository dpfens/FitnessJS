/**
 * Fat-free mass from bioelectrical impedance analysis (BIA) readings, with equations for children, adolescents, lean or obese adults and athletes.
 *
 * Fat-free mass is everything but fat: muscle, bone, organs and water. **Not medical advice.** BIA readings shift with hydration, food, exercise and electrode placement, so measure under the same conditions each time.
 *
 * ## Choosing an equation
 *
 * | Person | Equation | Needs reactance |
 * |---|---|---|
 * | White child, 8 to 15 | {@link FfmChildEstimator} | yes |
 * | White child or adolescent, 10 to 19 | {@link FfmAdolescentEstimator} | no |
 * | Lean adult (men under 20% fat, women under 30%), 17 to 62 | {@link FfmAdultLeanEstimator} | no |
 * | Obese adult (at or above those levels), 17 to 62 | {@link FfmAdultObeseEstimator} | no |
 * | Trained athlete (women 18 to 27, men 19 to 40) | {@link FfmAdultAthleteEstimator} | yes |
 *
 * The equations are specific to the analyzer type and population they were fitted on (single-frequency, hand-to-foot, as far as known). The classes do not check age or body fat: choosing the right one is up to you. Body fat percentage is `1 − FFM / weight`.
 *
 * @module
 */
import * as check from '../validation.js';
import { Gender } from "../enums.js";

/**
 * Inputs for the resistance-only impedance equations: sex, age, height (m), weight (kg) and resistance (ohms).
 *
 * @example
 * const params: composition.mass.ResistanceParams = {
 *   gender: Gender.Male, age: 30, height: 1.75, weight: 70, resistance: 500,
 * };
 * new FfmAdultLeanEstimator().estimate(params); // ≈ 59.35
 */
export interface ResistanceParams {
  /** Biological sex, which selects the regression coefficients. */
  gender: Gender;
  /** Age in years. */
  age: number;
  /** Height in meters. */
  height: number;
  /** Body weight in kg. */
  weight: number;
  /** Bioelectrical resistance in ohms. */
  resistance: number;
}

/**
 * {@link ResistanceParams} plus reactance (ohms), for the child and athlete equations.
 *
 * Read both values from the analyzer; reactance is not derived from resistance.
 *
 * @example
 * const params: composition.mass.ReactanceParams = {
 *   gender: Gender.Female, age: 22, height: 1.68, weight: 60, resistance: 550, reactance: 65,
 * };
 * new FfmAdultAthleteEstimator().estimate(params); // ≈ 48.43
 */
export interface ReactanceParams extends ResistanceParams {
  /** Bioelectrical reactance in ohms. */
  reactance: number;
}

/**
 * Common shape of the impedance equations. The type parameter says whether reactance is required.
 *
 * @example
 * const equation: composition.mass.FatFreeMassEstimator = new FfmAdolescentEstimator();
 * equation.estimate({ gender: Gender.Male, age: 15, height: 1.7, weight: 60, resistance: 550 }); // ≈ 48.36
 */
export interface FatFreeMassEstimator<T extends ResistanceParams = ResistanceParams> {
  /**
   * Estimates fat-free mass.
   *
   * @param params - inputs required by the formula
   * @returns fat-free mass in kg
   *
   * @example
   * const estimator = new composition.mass.FfmAdultLeanEstimator();
   * estimator.estimate({ gender: Gender.Female, age: 30, height: 1.68, weight: 60, resistance: 550 }); // ≈ 46.19
   */
  estimate(params: T): number;
}

/**
 * Fat-free mass of white children aged 8 to 15 from resistance and reactance (Lohman).
 *
 * ## Equation
 *
 * `FFM = 0.62 × height²/R + 0.21 × weight + 0.1 × Xc + 4.2`, height in **cm** in the equation (pass meters), weight kg, R and Xc in ohms.
 *
 * ## Study population
 *
 * White boys and girls aged 8 to 15.
 *
 * ## Limitations
 *
 * Not validated for other ancestries or ages; sex and age are ignored.
 *
 * ## Compared with alternatives
 *
 * {@link FfmAdolescentEstimator} covers ages 10 to 19 and needs no reactance.
 *
 * ## Source
 *
 * Lohman (1992), *Advances in Body Composition Assessment*, Human Kinetics. **Unverified** against the book.
 *
 * @example
 * new FfmChildEstimator().estimate({ gender: Gender.Female, age: 11, height: 1.45, weight: 38, resistance: 650, reactance: 65 }); // ≈ 38.73
 */
export class FfmChildEstimator implements FatFreeMassEstimator<ReactanceParams> {
  /**
   * Estimates fat-free mass of children from bioelectrical impedance.
   *
   * @param params - body measurements and resistance and reactance in ohms
   * @returns fat-free mass in kg
   *
   * @example
   * const estimator = new composition.mass.FfmChildEstimator();
   * estimator.estimate({
   *   gender: Gender.Male, age: 10, height: 1.4, weight: 35,
   *   resistance: 650, reactance: 65, // ohms
   * }); // ≈ 36.75
   */
  estimate({ height, weight, resistance, reactance }: ReactanceParams): number {
    check.nonNegative(reactance, 'reactance (ohms)');
    check.height(height);
    check.positive(weight, 'weight (kg)');
    check.positive(resistance, 'resistance (ohms)');
    const heightCm = height * 100;
    return (
      0.62 * (Math.pow(heightCm, 2) / resistance) +
      0.21 * weight +
      0.1 * reactance +
      4.2
    );
  }
}

/**
 * Fat-free mass of white children and adolescents aged 10 to 19 from resistance (Houtkooper).
 *
 * ## Equation
 *
 * `FFM = 0.61 × height²/R + 0.25 × weight + 1.31`, height in cm in the equation (pass meters).
 *
 * ## Study population
 *
 * White boys and girls aged 10 to 19.
 *
 * ## Limitations
 *
 * Not validated outside that group; sex and age are ignored.
 *
 * ## Compared with alternatives
 *
 * For ages under 10 use {@link FfmChildEstimator}.
 *
 * ## Source
 *
 * Houtkooper et al. (1992), *J Appl Physiol* 72:366–373. **Unverified** against the paper.
 *
 * @example
 * new FfmAdolescentEstimator().estimate({ gender: Gender.Male, age: 15, height: 1.7, weight: 60, resistance: 550 }); // ≈ 48.36
 */
export class FfmAdolescentEstimator implements FatFreeMassEstimator {
  /**
   * Estimates fat-free mass of children and adolescents from bioelectrical impedance.
   *
   * @param params - body measurements and resistance in ohms
   * @returns fat-free mass in kg
   *
   * @example
   * const estimator = new composition.mass.FfmAdolescentEstimator();
   * estimator.estimate({
   *   gender: Gender.Female, age: 16, height: 1.65, weight: 55,
   *   resistance: 600, // ohms
   * }); // ≈ 42.74
   */
  estimate({ height, weight, resistance }: ResistanceParams): number {
    check.height(height);
    check.positive(weight, 'weight (kg)');
    check.positive(resistance, 'resistance (ohms)');
    const heightCm = height * 100;
    return 0.61 * (Math.pow(heightCm, 2) / resistance) + 0.25 * weight + 1.31;
  }
}

/**
 * Fat-free mass of lean adults from resistance, using the Segal equations.
 *
 * ## Equation
 *
 * Height in cm in the equation (pass meters).
 *
 * - Men: `0.0006636 × height² − 0.02117 × R + 0.62854 × weight − 0.1238 × age + 9.33285`
 * - Women: `0.000646 × height² − 0.014 × R + 0.421 × weight + 10.4`
 *
 * ## Study population
 *
 * American Indian, Black, Hispanic and White adults aged 17 to 62; lean means under 20% fat (men) or 30% (women).
 *
 * ## Limitations
 *
 * Needs a prior idea of body fat to choose between this and {@link FfmAdultObeseEstimator}. Athletes are better served by {@link FfmAdultAthleteEstimator}.
 *
 * ## Source
 *
 * Segal et al. (1988), *Am J Clin Nutr* 47:7–14. **Unverified** against the paper.
 *
 * @example
 * new FfmAdultLeanEstimator().estimate({ gender: Gender.Male, age: 30, height: 1.75, weight: 70, resistance: 500 }); // ≈ 59.35
 */
export class FfmAdultLeanEstimator implements FatFreeMassEstimator {
  /**
   * Estimates fat-free mass of lean adults from bioelectrical impedance.
   *
   * @param params - body measurements and resistance in ohms
   * @returns fat-free mass in kg
   *
   * @example
   * const estimator = new composition.mass.FfmAdultLeanEstimator();
   * estimator.estimate({
   *   gender: Gender.Male, age: 35, height: 1.78, weight: 74,
   *   resistance: 480, // ohms
   * }); // ≈ 62.38
   */
  estimate({ gender, age, height, weight, resistance }: ResistanceParams): number {
    check.gender(gender);
    check.age(age);
    check.height(height);
    check.positive(weight, 'weight (kg)');
    check.positive(resistance, 'resistance (ohms)');
    const heightCm = height * 100;
    if (gender === Gender.Female) {
      return (
        0.000646 * Math.pow(heightCm, 2) -
        0.014 * resistance +
        0.421 * weight +
        10.4
      );
    }
    return (
      0.0006636 * Math.pow(heightCm, 2) -
      0.02117 * resistance +
      0.62854 * weight -
      0.1238 * age +
      9.33285
    );
  }
}

/**
 * Fat-free mass of obese adults from resistance, using the Segal equations.
 *
 * ## Equation
 *
 * Height in cm in the equation (pass meters).
 *
 * - Men: `0.0008858 × height² − 0.02999 × R + 0.42688 × weight − 0.07002 × age + 14.52435`
 * - Women: `0.00091186 × height² − 0.01466 × R + 0.2999 × weight − 0.07012 × age + 9.37938`
 *
 * ## Study population
 *
 * American Indian, Black, Hispanic and White adults aged 17 to 62; obese means 20% fat or more (men) or 30% (women).
 *
 * ## Limitations
 *
 * Not for lean people; use {@link FfmAdultLeanEstimator}.
 *
 * ## Source
 *
 * Segal et al. (1988), *Am J Clin Nutr* 47:7–14. **Unverified** against the paper.
 *
 * @example
 * new FfmAdultObeseEstimator().estimate({ gender: Gender.Female, age: 45, height: 1.65, weight: 95, resistance: 480 }); // ≈ 52.5
 */
export class FfmAdultObeseEstimator implements FatFreeMassEstimator {
  /**
   * Estimates fat-free mass of obese adults from bioelectrical impedance.
   *
   * @param params - body measurements and resistance in ohms
   * @returns fat-free mass in kg
   *
   * @example
   * const estimator = new composition.mass.FfmAdultObeseEstimator();
   * estimator.estimate({
   *   gender: Gender.Female, age: 45, height: 1.65, weight: 95,
   *   resistance: 500, // ohms
   * }); // ≈ 52.21
   */
  estimate({ gender, age, height, weight, resistance }: ResistanceParams): number {
    check.gender(gender);
    check.age(age);
    check.height(height);
    check.positive(weight, 'weight (kg)');
    check.positive(resistance, 'resistance (ohms)');
    const heightCm = height * 100;
    if (gender === Gender.Female) {
      return (
        0.00091186 * Math.pow(heightCm, 2) -
        0.01466 * resistance +
        0.2999 * weight -
        0.07012 * age +
        9.37938
      );
    }
    return (
      0.0008858 * Math.pow(heightCm, 2) -
      0.02999 * resistance +
      0.42688 * weight -
      0.07002 * age +
      14.52435
    );
  }
}

/**
 * Fat-free mass of trained athletes from impedance: Fornetti's equation for women and Oppliger's for men.
 *
 * ## Equation
 *
 * Height in cm in the equations (pass meters).
 *
 * - Women: `0.282 × height + 0.415 × weight − 0.037 × R + 0.096 × Xc − 9.734`
 * - Men: `0.186 × height²/R + 0.701 × weight + 1.949` (reactance unused)
 *
 * ## Study population
 *
 * Female collegiate athletes aged 18 to 27 and male athletes aged 19 to 40.
 *
 * ## Limitations
 *
 * Not for recreational exercisers or children.
 *
 * ## Source
 *
 * Fornetti et al. (1999), *J Appl Physiol* 87:1114; Oppliger et al. (1991), *Med Sci Sports Exerc* 23:247–253. **Unverified** against both.
 *
 * @example
 * new FfmAdultAthleteEstimator().estimate({ gender: Gender.Female, age: 22, height: 1.68, weight: 60, resistance: 550, reactance: 65 }); // ≈ 48.43
 */
export class FfmAdultAthleteEstimator implements FatFreeMassEstimator<ReactanceParams> {
  /**
   * Estimates fat-free mass of adult athletes from bioelectrical impedance.
   *
   * @param params - body measurements and resistance and reactance in ohms
   * @returns fat-free mass in kg
   *
   * @example
   * const estimator = new composition.mass.FfmAdultAthleteEstimator();
   * estimator.estimate({
   *   gender: Gender.Male, age: 24, height: 1.82, weight: 82,
   *   resistance: 420, reactance: 55, // ohms
   * }); // ≈ 74.1
   */
  estimate({ gender, height, weight, resistance, reactance }: ReactanceParams): number {
    check.gender(gender);
    check.nonNegative(reactance, 'reactance (ohms)');
    check.height(height);
    check.positive(weight, 'weight (kg)');
    check.positive(resistance, 'resistance (ohms)');
    const heightCm = height * 100;
    if (gender === Gender.Female) {
      return 0.282 * heightCm + 0.415 * weight - 0.037 * resistance + 0.096 * reactance - 9.734;
    }
    return 0.186 * (Math.pow(heightCm, 2) / resistance) + 0.701 * weight + 1.949;
  }
}

/**
 * Holds one person's sex, age, height and weight, so each impedance reading needs only the analyzer's numbers.
 *
 * Use `estimateFfm` for resistance-only equations and `estimateFfmWithReactance` for the child and athlete equations.
 *
 * @example
 * const person = new Mass(Gender.Male, 30, 1.75, 70);
 * const ffm = person.estimateFfm(new FfmAdultLeanEstimator(), 500); // ≈ 59.35
 * 1 - ffm / 70; // ≈ 0.1521
 */
export class Mass {
  private gender: Gender;
  private age: number;
  private height: number; // in meters
  private weight: number; // in kg

  /**
   * @param gender - biological sex
   * @param age - age in years
   * @param height - height in meters
   * @param weight - weight in kg
   *
   * @example
   * // gender, age in years, height in meters, weight in kg
   * const mass = new composition.mass.Mass(Gender.Male, 24, 1.82, 82);
   */
  constructor(gender: Gender, age: number, height: number, weight: number) {
    this.gender = check.gender(gender);
    this.age = check.age(age);
    this.height = check.height(height);
    this.weight = check.positive(weight, 'weight (kg)');
  }

  /**
   * The stored measurements as estimator input. `resistance` is `NaN` until
   *
   * the caller overrides it.
   */
  private get baseParams(): ResistanceParams {
    return {
      gender: this.gender,
      age: this.age,
      height: this.height,
      weight: this.weight,
      resistance: NaN, // overwritten by callers below
    };
  }

  /**
   * Computes fat-free mass using a resistance-only Estimator.
   * @param Estimator - the FFM formula to apply
   * @param resistance - bioelectrical resistance in ohms
   * @returns Fat Free Mass in kg
   *
   * @example
   * const mass = new composition.mass.Mass(Gender.Male, 24, 1.82, 82);
   * // formula, resistance in ohms
   * mass.estimateFfm(new composition.mass.FfmAdultLeanEstimator(), 420); // ≈ 70.99
   */
  estimateFfm(Estimator: FatFreeMassEstimator<ResistanceParams>, resistance: number): number {
    return Estimator.estimate({ ...this.baseParams, resistance });
  }

  /**
   * Computes fat-free mass using a resistance + reactance Estimator.
   * @param Estimator - the FFM formula to apply
   * @param resistance - bioelectrical resistance in ohms
   * @param reactance - bioelectrical reactance in ohms
   * @returns Fat Free Mass in kg
   *
   * @example
   * const mass = new composition.mass.Mass(Gender.Male, 24, 1.82, 82);
   * // formula, resistance and reactance in ohms
   * mass.estimateFfmWithReactance(new composition.mass.FfmAdultAthleteEstimator(), 420, 55); // ≈ 74.1
   */
  estimateFfmWithReactance(
    Estimator: FatFreeMassEstimator<ReactanceParams>,
    resistance: number,
    reactance: number
  ): number {
    return Estimator.estimate({ ...this.baseParams, resistance, reactance });
  }
}