/**
 * Body density and body fat from skinfolds and underwater weighing.
 *
 * @module
 */
import * as check from '../validation.js';
import { Gender } from "../enums.js";

/** Inputs for skinfold formulas. */
export interface SkinfoldDensityParams {
  /** Biological sex, which selects the regression coefficients. */
  gender: Gender;
  /** Age in years. */
  age: number;
  /** Sum of skinfolds in mm; which sites are summed depends on the estimator. */
  sum: number;
}

/**
 * Estimator interface for skinfold-based body density (%body density)
 * estimation formulas.
 */
export interface SkinfoldDensityEstimator {
  /**
   * Estimates body density from a sum of skinfolds.
   *
   * @returns body density in g/cc
   *
   * @example
   * const estimator = new composition.density.SkinfoldDensityWhiteMaleEstimator();
   * estimator.estimate({ gender: Gender.Male, age: 40, sum: 60 }); // ≈ 1.0552 (g/cc)
   */
  estimate(params: SkinfoldDensityParams): number;
}

/**
 * Estimator interface for skinfold formulas that give body fat directly,
 * skipping body density.
 */
export interface SkinfoldFatEstimator {
  /**
   * Estimates body fat percentage from a sum of skinfolds.
   *
   * @returns body fat percentage as a decimal
   *
   * @example
   * const estimator = new composition.density.SkinfoldDensityChildEstimator();
   * estimator.estimateFat({ gender: Gender.Female, age: 12, sum: 30 }); // ≈ 0.234
   */
  estimateFat(params: SkinfoldDensityParams): number;
}

/**
 * Skinfold density formula for children
 *
 * @remarks
 * Black and white boys and girls aged 6 to 17.
 * @see Slaughter et al. (1988), Human Biology 60:709-723.
 *
 * @example
 * const estimator = new composition.density.SkinfoldDensityChildEstimator();
 * estimator.estimateFat({ gender: Gender.Male, age: 12, sum: 25 }); // ≈ 0.1938
 */
export class SkinfoldDensityChildEstimator implements SkinfoldFatEstimator {
  /**
   * Estimates a child's body fat percentage from the sum of two skinfolds.
   *
   * @param sum - sum2SKF in mm
   * @returns body fat percentage as a decimal
   *
   * @example
   * const estimator = new composition.density.SkinfoldDensityChildEstimator();
   * estimator.estimateFat({ gender: Gender.Male, age: 12, sum: 25 }); // ≈ 0.1938
   */
  estimateFat({ gender, sum }: SkinfoldDensityParams): number {
    check.gender(gender);
    check.positive(sum, 'skinfold sum (mm)');
    if (gender === Gender.Female) {
      return (0.61 * sum + 5.1) / 100;
    }
    return (0.735 * sum + 1.0) / 100;
  }
}

/**
 * Skinfold density formula for Black and Hispanic females (and, per the original formula, non-females)
 *
 * @remarks
 * Skinfolds in mm, age in years.
 * @see Jackson, Pollock and Ward (1980), Med Sci Sports Exerc 12:175-182.
 *
 * @example
 * const estimator = new composition.density.SkinfoldDensityBlackHispanicFemaleEstimator();
 * estimator.estimate({ gender: Gender.Female, age: 30, sum: 110 }); // ≈ 1.0483
 */
export class SkinfoldDensityBlackHispanicFemaleEstimator
  implements SkinfoldDensityEstimator
{
  /**
   * Estimates body density from the sum of seven skinfolds and age.
   *
   * @param sum - sum7SKF in mm (chest + abdomen + thigh + triceps + subscapular + suprailiac + midaxilla)
   * @returns body density in g/cc
   *
   * @example
   * const estimator = new composition.density.SkinfoldDensityBlackHispanicFemaleEstimator();
   * estimator.estimate({ gender: Gender.Female, age: 30, sum: 110 }); // ≈ 1.0483
   */
  estimate({ gender, age, sum }: SkinfoldDensityParams): number {
    check.gender(gender);
    check.age(age);
    check.positive(sum, 'skinfold sum (mm)');
    if (gender === Gender.Female) {
      return (
        1.097 - 0.00046971 * sum + 0.00000056 * Math.pow(sum, 2) - 0.00012828 * age
      );
    }
    return (
      1.112 - 0.00043499 * sum + 0.00000055 * Math.pow(sum, 2) - 0.00028826 * age
    );
  }
}

/**
 * Skinfold density formula for white males (per the original formula, gender-independent)
 *
 * @remarks
 * Skinfolds in mm, age in years. White men aged 18 to 61.
 * @see Jackson and Pollock (1978), Br J Nutr 40:497-504.
 *
 * @example
 * const estimator = new composition.density.SkinfoldDensityWhiteMaleEstimator();
 * estimator.estimate({ gender: Gender.Male, age: 30, sum: 45 }); // ≈ 1.0677
 */
export class SkinfoldDensityWhiteMaleEstimator
  implements SkinfoldDensityEstimator
{
  /**
   * Estimates body density from the sum of three skinfolds and age.
   *
   * @param sum - sum3SKF in mm (chest + abdomen + thigh)
   * @returns body density in g/cc
   *
   * @example
   * const estimator = new composition.density.SkinfoldDensityWhiteMaleEstimator();
   * estimator.estimate({ gender: Gender.Male, age: 30, sum: 45 }); // ≈ 1.0677
   */
  estimate({ age, sum }: SkinfoldDensityParams): number {
    check.age(age);
    check.positive(sum, 'skinfold sum (mm)');
    return (
      1.10938 - 0.0008267 * sum + 0.0000016 * Math.pow(sum, 2) - 0.0002574 * age
    );
  }
}

/**
 * Skinfold density formula for white females with anorexia
 *
 * @remarks
 * Skinfolds in mm, age in years.
 * @see Jackson, Pollock and Ward (1980), Med Sci Sports Exerc 12:175-182.
 *
 * @example
 * const estimator = new composition.density.SkinfoldDensityWhiteFemaleAnorexicEstimator();
 * estimator.estimate({ gender: Gender.Female, age: 25, sum: 25 }); // ≈ 1.0726
 */
export class SkinfoldDensityWhiteFemaleAnorexicEstimator
  implements SkinfoldDensityEstimator
{
  /**
   * Estimates body density from the sum of three skinfolds and age.
   *
   * @param sum - sum3SKF in mm (triceps + suprailiac + thigh)
   * @returns body density in g/cc
   *
   * @example
   * const estimator = new composition.density.SkinfoldDensityWhiteFemaleAnorexicEstimator();
   * estimator.estimate({ gender: Gender.Female, age: 25, sum: 25 }); // ≈ 1.0726
   */
  estimate({ age, sum }: SkinfoldDensityParams): number {
    check.age(age);
    check.positive(sum, 'skinfold sum (mm)');
    return (
      1.0994921 -
      0.0009929 * sum +
      0.0000023 * Math.pow(sum, 2) -
      0.0001392 * age
    );
  }
}

/**
 * Skinfold density formula for athletes
 *
 * @remarks
 * Skinfolds in mm, age in years. Female athletes aged 19 to 29, male athletes aged 18 to 61.
 * @see Women: Jackson, Pollock and Ward (1980), Med Sci Sports Exerc 12:175-182.
 * @see Men: Jackson and Pollock (1978), Br J Nutr 40:497-504.
 *
 * @example
 * const estimator = new composition.density.SkinfoldDensityAthleteEstimator();
 * estimator.estimate({ gender: Gender.Female, age: 22, sum: 70 }); // ≈ 1.0513
 */
export class SkinfoldDensityAthleteEstimator
  implements SkinfoldDensityEstimator
{
  /**
   * Estimates body density of an athlete from skinfolds and age; the sites summed depend on sex.
   *
   * @param sum - female: sum4SKF (triceps + anterior suprailiac + abdomen + thigh);
   *              male: sum7SKF (chest + abdomen + thigh + triceps + subscapular + suprailiac + midaxilla)
   * @returns body density in g/cc
   *
   * @example
   * const estimator = new composition.density.SkinfoldDensityAthleteEstimator();
   * estimator.estimate({ gender: Gender.Female, age: 22, sum: 70 }); // ≈ 1.0513
   */
  estimate({ gender, age, sum }: SkinfoldDensityParams): number {
    check.gender(gender);
    check.age(age);
    check.positive(sum, 'skinfold sum (mm)');
    if (gender === Gender.Female) {
      return (
        1.096095 - 0.0006952 * sum + 0.0000011 * Math.pow(sum, 2) - 0.0000714 * age
      );
    }
    return (
      1.112 - 0.00043499 * sum + 0.00000055 * Math.pow(sum, 2) - 0.00028826 * age
    );
  }
}

/**
 * Skinfold density formula for Black collegiate athletes, ages 18-34
 *
 * @remarks
 * Skinfolds in mm. Ages 18 to 34.
 * @see Evans et al. (2005), Med Sci Sports Exerc 37:2006-2011.
 *
 * @example
 * const estimator = new composition.density.SkinfoldDensityCollegiateAthleteBlackEstimator();
 * estimator.estimateFat({ gender: Gender.Male, age: 20, sum: 40 }); // ≈ 0.1053
 */
export class SkinfoldDensityCollegiateAthleteBlackEstimator
  implements SkinfoldFatEstimator
{
  /**
   * Estimates a Black collegiate athlete's body fat percentage from the sum of three skinfolds.
   *
   * @param sum - sum3SKF in mm (abdomen + thigh + triceps)
   * @returns body fat percentage as a decimal
   *
   * @example
   * const estimator = new composition.density.SkinfoldDensityCollegiateAthleteBlackEstimator();
   * estimator.estimateFat({ gender: Gender.Male, age: 20, sum: 40 }); // ≈ 0.1053
   */
  estimateFat({ gender, sum }: SkinfoldDensityParams): number {
    check.gender(gender);
    check.positive(sum, 'skinfold sum (mm)');
    if (gender === Gender.Female) {
      return (8.997 + 0.2468 * sum - 1.998) / 100;
    }
    return (8.997 + 0.2468 * sum - 6.343 - 1.998) / 100;
  }
}

/**
 * Skinfold density formula for white collegiate athletes, ages 18-34
 *
 * @remarks
 * Skinfolds in mm. Ages 18 to 34.
 * @see Evans et al. (2005), Med Sci Sports Exerc 37:2006-2011.
 *
 * @example
 * const estimator = new composition.density.SkinfoldDensityCollegiateAthleteWhiteEstimator();
 * estimator.estimateFat({ gender: Gender.Male, age: 20, sum: 40 }); // ≈ 0.1253
 */
export class SkinfoldDensityCollegiateAthleteWhiteEstimator
  implements SkinfoldFatEstimator
{
  /**
   * Estimates a White collegiate athlete's body fat percentage from the sum of three skinfolds.
   *
   * @param sum - sum3SKF in mm (abdomen + thigh + triceps)
   * @returns body fat percentage as a decimal
   *
   * @example
   * const estimator = new composition.density.SkinfoldDensityCollegiateAthleteWhiteEstimator();
   * estimator.estimateFat({ gender: Gender.Male, age: 20, sum: 40 }); // ≈ 0.1253
   */
  estimateFat({ gender, sum }: SkinfoldDensityParams): number {
    check.gender(gender);
    check.positive(sum, 'skinfold sum (mm)');
    if (gender === Gender.Female) {
      return (8.997 + 0.2468 * sum) / 100;
    }
    return (8.997 + 0.2468 * sum - 6.343) / 100;
  }
}

/**
 * computes body density and body volume, delegating skinfold-based
 * density estimation to a pluggable SkinfoldDensityEstimator
 *
 * @example
 * const density = new composition.density.Density(Gender.Male, 30, 75, new composition.density.SkinfoldDensityWhiteMaleEstimator());
 * density.skinfoldDb(45); // ≈ 1.0677 (g/cc from a 45 mm skinfold sum)
 */
export class Density {
  private gender: Gender;
  private age: number;
  private weight: number;
  private skinfoldEstimator?: SkinfoldDensityEstimator;

  /**
   * @param gender - biological sex
   * @param age - age in years
   * @param weight - weight in kg
   * @param skinfoldEstimator - formula used by {@link Density.skinfoldDb}
   *
   * @example
   * // gender, age in years, weight in kg, skinfold formula
   * const density = new composition.density.Density(Gender.Male, 30, 75, new composition.density.SkinfoldDensityWhiteMaleEstimator());
   */
  constructor(
    gender: Gender,
    age: number,
    weight: number,
    skinfoldEstimator?: SkinfoldDensityEstimator
  ) {
    this.gender = check.gender(gender);
    this.age = check.age(age);
    this.weight = check.positive(weight, 'weight (kg)');
    this.skinfoldEstimator = skinfoldEstimator;
  }

  /**
   * Replaces the skinfold density formula.
   *
   * @param Estimator - formula to use from now on
   *
   * @example
   * const density = new composition.density.Density(Gender.Female, 22, 60);
   * density.setSkinfoldEstimator(new composition.density.SkinfoldDensityAthleteEstimator());
   * density.skinfoldDb(70); // ≈ 1.0513 (g/cc)
   */
  setSkinfoldEstimator(Estimator: SkinfoldDensityEstimator): void {
    this.skinfoldEstimator = Estimator;
  }

  /**
   * Delegates to the configured skinfold density Estimator.
   * @param sum - skinfold sum in mm; which skinfolds are summed depends on the Estimator in use
   * @returns body density in g/cc
   *
   * @example
   * const density = new composition.density.Density(Gender.Male, 30, 75, new composition.density.SkinfoldDensityWhiteMaleEstimator());
   * density.skinfoldDb(45); // ≈ 1.0677 (g/cc)
   */
  skinfoldDb(sum: number): number {
    if (!this.skinfoldEstimator) {
      throw new Error("No skinfold density Estimator set.");
    }
    return this.skinfoldEstimator.estimate({
      gender: this.gender,
      age: this.age,
      sum,
    });
  }

  /**
   * Converts body density at total lung capacity (TLC) to body density
   * at residual volume (RV).
   * @param bd - body density at TLC in g/cc
   * @returns body density at residual volume in g/cc
   *
   * @remarks
   * Standard error of estimate 0.0067 g/cc for men and 0.0061 g/cc for women.
   * @see Donnelly et al. (1988), Med Sci Sports Exerc 20(1):66-69. {@link https://pubmed.ncbi.nlm.nih.gov/3343920/ | PMID 3343920}
   *
   * @example
   * const density = new composition.density.Density(Gender.Male, 30, 75, new composition.density.SkinfoldDensityWhiteMaleEstimator());
   * // convert a density measured at total lung capacity
   * density.dbAtRV(1.06); // ≈ 1.0238 (g/cc)
   */
  dbAtRV(bd: number): number {
    check.inRange(bd, 0.8, 1.2, 'body density (g/cc)');
    if (this.gender === Gender.Female) {
      return 0.4745 * bd + 0.5173;
    }
    return 0.5829 * bd + 0.4059;
  }

  /**
   * Computes body volume from underwater weighing.
   * @param uww - underwater weight in kg
   * @param rv - residual volume in mL
   * @param gv - volume of air in the gastrointestinal tract in mL (default: 100mL)
   * @returns body volume in litres
   *
   * @example
   * const density = new composition.density.Density(Gender.Male, 30, 75, new composition.density.SkinfoldDensityWhiteMaleEstimator());
   * // 3.5 kg underwater weight, 1500 mL residual volume
   * density.bodyVol(3.5, 1500); // ≈ 69.9
   */
  bodyVol(uww: number, rv: number, gv: number = 100): number {
    check.inRange(uww, 0, this.weight, 'underwater weight (kg)');
    check.nonNegative(rv, 'residual volume (mL)');
    check.nonNegative(gv, 'gas volume (mL)');
    // Water density is taken as 1.0 kg/L.
    return (this.weight - uww) / 1.0 - (rv + gv) / 1000;
  }
}