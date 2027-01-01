/**
 * Fat-free mass from bioelectrical impedance analysis (BIA).
 *
 * @module
 */
import * as check from '../validation.js';
import { Gender } from "../enums.js";

/** Inputs for bioelectrical impedance formulas. */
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
 * Extends {@link ResistanceParams} with reactance, for formulas that
 * require bioelectrical reactance in addition to resistance.
 */
export interface ReactanceParams extends ResistanceParams {
  /** Bioelectrical reactance in ohms. */
  reactance: number;
}

/**
 * Estimator interface for fat-free mass (FFM) estimation formulas.
 * Generic over the params shape so both resistance-only and
 * resistance+reactance formulas can implement the same interface.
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
   * estimator.estimate({ gender: Gender.Female, age: 30, height: 1.68, weight: 60, resistance: 550 }); // ≈ 46.19 (kg)
   */
  estimate(params: T): number;
}

/**
 * Lohman (1992) — fat-free mass in white boys and girls, 8-15 years.
 * @returns Fat Free Mass in kg
 *
 * @see Lohman (1992), Advances in Body Composition Assessment. Human Kinetics.
 *
 * @example
 * const estimator = new composition.mass.FfmChildEstimator();
 * estimator.estimate({
 *   gender: Gender.Male, age: 10, height: 1.4, weight: 35,
 *   resistance: 650, reactance: 65, // ohms
 * }); // ≈ 36.75 (kg)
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
   * }); // ≈ 36.75 (kg)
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
 * Houtkooper et al. (1992) — fat-free mass in white boys and girls, 10-19 years.
 * @returns Fat Free Mass in kg
 *
 * @see Houtkooper et al. (1992), J Appl Physiol 72:366-373.
 *
 * @example
 * const estimator = new composition.mass.FfmAdolescentEstimator();
 * estimator.estimate({
 *   gender: Gender.Female, age: 16, height: 1.65, weight: 55,
 *   resistance: 600, // ohms
 * }); // ≈ 42.74 (kg)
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
   * }); // ≈ 42.74 (kg)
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
 * Segal et al. (1988) — fat-free mass for lean adults
 * (American Indian, Black, Hispanic, and White).
 * Women: %BF < .30. Men: %BF < .20.
 * @returns Fat Free Mass in kg
 *
 * @remarks
 * Validated at ages 17 to 62.
 * @see Segal et al. (1988), Am J Clin Nutr 47:7-14.
 *
 * @example
 * const estimator = new composition.mass.FfmAdultLeanEstimator();
 * estimator.estimate({
 *   gender: Gender.Male, age: 35, height: 1.78, weight: 74,
 *   resistance: 480, // ohms
 * }); // ≈ 62.38 (kg)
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
   * }); // ≈ 62.38 (kg)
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
 * Segal et al. (1988) — fat-free mass for obese adults
 * (American Indian, Black, Hispanic, and White).
 * Women: %BF > .30. Men: %BF > .20.
 * @returns Fat Free Mass in kg
 *
 * @remarks
 * Validated at ages 17 to 62.
 * @see Segal et al. (1988), Am J Clin Nutr 47:7-14.
 *
 * @example
 * const estimator = new composition.mass.FfmAdultObeseEstimator();
 * estimator.estimate({
 *   gender: Gender.Female, age: 45, height: 1.65, weight: 95,
 *   resistance: 500, // ohms
 * }); // ≈ 52.21 (kg)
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
   * }); // ≈ 52.21 (kg)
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
 * Fornetti et al. (1999) for female athletes (18-27 years) and
 * Oppliger et al. (1991) for male athletes (19-40 years).
 * @returns Fat Free Mass in kg
 *
 * @see Women: Fornetti et al. (1999), J Appl Physiol 87:1114.
 * @see Men: Oppliger et al. (1991), Med Sci Sports Exerc 23:247-253.
 *
 * @example
 * const estimator = new composition.mass.FfmAdultAthleteEstimator();
 * estimator.estimate({
 *   gender: Gender.Male, age: 24, height: 1.82, weight: 82,
 *   resistance: 420, reactance: 55, // ohms
 * }); // ≈ 74.1 (kg)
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
   * }); // ≈ 74.1 (kg)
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
 * estimates body composition (fat-free mass) using a
 * pluggable bioelectrical impedance analysis (BIA) Estimator
 *
 * @example
 * const mass = new composition.mass.Mass(Gender.Male, 24, 1.82, 82);
 * mass.estimateFfm(new composition.mass.FfmAdultLeanEstimator(), 420); // ≈ 70.99 (kg)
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
   * mass.estimateFfm(new composition.mass.FfmAdultLeanEstimator(), 420); // ≈ 70.99 (kg)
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
   * mass.estimateFfmWithReactance(new composition.mass.FfmAdultAthleteEstimator(), 420, 55); // ≈ 74.1 (kg)
   */
  estimateFfmWithReactance(
    Estimator: FatFreeMassEstimator<ReactanceParams>,
    resistance: number,
    reactance: number
  ): number {
    return Estimator.estimate({ ...this.baseParams, resistance, reactance });
  }
}