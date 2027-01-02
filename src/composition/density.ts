/**
 * Body density from skinfold calipers or underwater weighing, the input to body fat equations, plus direct skinfold body fat equations for children and collegiate athletes.
 *
 * **Not medical advice.** Skinfold results depend heavily on the tester's technique.
 *
 * ## Choosing an equation
 *
 * Skinfolds are in mm. Each equation needs its own sites: summing the wrong ones gives a wrong answer without an error.
 *
 * | Person | Class | Sites to sum | Returns |
 * |---|---|---|---|
 * | Child, 6 to 17 | {@link SkinfoldDensityChildEstimator} | triceps, calf | body fat fraction |
 * | White man, 18 to 61 | {@link SkinfoldDensityWhiteMaleEstimator} | chest, abdomen, thigh | density |
 * | Black or Hispanic woman | {@link SkinfoldDensityBlackHispanicFemaleEstimator} | seven sites | density |
 * | Athlete (women 19 to 29, men 18 to 61) | {@link SkinfoldDensityAthleteEstimator} | women four, men seven | density |
 * | White woman with anorexia | {@link SkinfoldDensityWhiteFemaleAnorexicEstimator} | triceps, suprailiac, thigh | density |
 * | Collegiate athlete, 18 to 34 | {@link SkinfoldDensityCollegiateAthleteWhiteEstimator}, {@link SkinfoldDensityCollegiateAthleteBlackEstimator} | abdomen, thigh, triceps | body fat fraction |
 *
 * Turn a density (g/cc) into body fat with {@link composition.fat}. Site lists are the standard ones for these equations and were **not** checked against each paper.
 *
 * @module
 */
import * as check from '../validation.js';
import { Gender } from "../enums.js";

/**
 * Inputs to the skinfold equations: sex, age in years and the sum of skinfolds in mm.
 *
 * Which sites go into `sum` depends on the equation; see the {@link composition.density | site table}.
 *
 * @example
 * const params: composition.density.SkinfoldDensityParams = { gender: Gender.Male, age: 30, sum: 45 };
 * new SkinfoldDensityWhiteMaleEstimator().estimate(params); // ≈ 1.07
 */
export interface SkinfoldDensityParams {
  /** Biological sex, which selects the regression coefficients. */
  gender: Gender;
  /** Age in years. */
  age: number;
  /** Sum of skinfolds in mm; which sites are summed depends on the estimator. */
  sum: number;
}

/**
 * Common shape of the skinfold equations that return body density in g/cc. Pass one to {@link Density}.
 *
 * @example
 * const equation: composition.density.SkinfoldDensityEstimator = new SkinfoldDensityAthleteEstimator();
 * equation.estimate({ gender: Gender.Female, age: 22, sum: 60 }); // ≈ 1.06
 */
export interface SkinfoldDensityEstimator {
  /**
   * Estimates body density from a sum of skinfolds.
   *
   * @returns body density in g/cc
   *
   * @example
   * const estimator = new composition.density.SkinfoldDensityWhiteMaleEstimator();
   * estimator.estimate({ gender: Gender.Male, age: 40, sum: 60 }); // ≈ 1.06
   */
  estimate(params: SkinfoldDensityParams): number;
}

/**
 * Common shape of the skinfold equations that give body fat directly, as a decimal, without a density step.
 *
 * These cannot be passed to {@link Density}.
 *
 * @example
 * const equation: composition.density.SkinfoldFatEstimator = new SkinfoldDensityChildEstimator();
 * equation.estimateFat({ gender: Gender.Female, age: 11, sum: 30 }); // 0.234
 */
export interface SkinfoldFatEstimator {
  /**
   * Estimates body fat percentage from a sum of skinfolds.
   *
   * @returns body fat percentage as a decimal
   *
   * @example
   * const estimator = new composition.density.SkinfoldDensityChildEstimator();
   * estimator.estimateFat({ gender: Gender.Female, age: 12, sum: 30 }); // 0.234
   */
  estimateFat(params: SkinfoldDensityParams): number;
}

/**
 * Body fat of children aged 6 to 17 from triceps and calf skinfolds (Slaughter).
 *
 * Despite its name, it returns **body fat as a decimal**, not density.
 *
 * ## Equation
 *
 * - Boys: `%fat = 0.735 × sum + 1.0`
 * - Girls: `%fat = 0.61 × sum + 5.1`
 *
 * ## Study population
 *
 * Black and white boys and girls aged 6 to 17.
 *
 * ## Limitations
 *
 * Age is not used. Other groups are not covered.
 *
 * ## Source
 *
 * Slaughter et al. (1988), *Human Biology* 60:709–723. **Unverified** against the paper.
 *
 * @example
 * new SkinfoldDensityChildEstimator().estimateFat({ gender: Gender.Male, age: 11, sum: 30 }); // 0.2305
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
 * Body density from a sum of seven skinfolds and age, used for Black and Hispanic women (Jackson, Pollock and Ward).
 *
 * ## Equation
 *
 * - Women: `1.097 − 0.00046971S + 0.00000056S² − 0.00012828 × age`
 * - Men: `1.112 − 0.00043499S + 0.00000055S² − 0.00028826 × age`
 *
 * S is the sum of chest, midaxillary, triceps, subscapular, abdomen, suprailiac and thigh skinfolds in mm. With `Gender.Male` the code applies the seven-site men's equation.
 *
 * ## Study population
 *
 * The 1980 paper studied women aged roughly 18 to 55 (unverified).
 *
 * ## Limitations
 *
 * Use {@link composition.fat.OrtizFatEstimator} or another suitable equation for the density-to-fat step.
 *
 * ## Source
 *
 * Jackson, Pollock and Ward (1980), *Med Sci Sports Exerc* 12:175–182. **Unverified** against the paper.
 *
 * @example
 * new SkinfoldDensityBlackHispanicFemaleEstimator().estimate({ gender: Gender.Female, age: 30, sum: 120 }); // ≈ 1.04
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
   * estimator.estimate({ gender: Gender.Female, age: 30, sum: 110 }); // ≈ 1.05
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
 * Body density of white men from the Jackson–Pollock three-site skinfold equation.
 *
 * ## Equation
 *
 * `1.10938 − 0.0008267S + 0.0000016S² − 0.0002574 × age`, where S is chest + abdomen + thigh in mm.
 *
 * `gender` is ignored; the equation is for men.
 *
 * ## Study population
 *
 * White men aged 18 to 61.
 *
 * ## Compared with alternatives
 *
 * For athletes of either sex see {@link SkinfoldDensityAthleteEstimator}.
 *
 * ## Source
 *
 * Jackson and Pollock (1978), *Br J Nutr* 40:497–504. **Unverified** against the paper.
 *
 * @example
 * new SkinfoldDensityWhiteMaleEstimator().estimate({ gender: Gender.Male, age: 30, sum: 45 }); // ≈ 1.07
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
   * estimator.estimate({ gender: Gender.Male, age: 30, sum: 45 }); // ≈ 1.07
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
 * Body density of white women with anorexia from three skinfolds and age.
 *
 * **Not a diagnostic tool.** Assessment of anyone with an eating disorder belongs with their clinical team.
 *
 * ## Equation
 *
 * `1.0994921 − 0.0009929S + 0.0000023S² − 0.0001392 × age`, where S is triceps + suprailiac + thigh in mm. `gender` is ignored.
 *
 * ## Study population
 *
 * This is the general three-site women's equation; the cited paper's sample was not checked for an anorexic group, so the class name's claim is **unverified**.
 *
 * ## Source
 *
 * Jackson, Pollock and Ward (1980), *Med Sci Sports Exerc* 12:175–182.
 *
 * @example
 * new SkinfoldDensityWhiteFemaleAnorexicEstimator().estimate({ gender: Gender.Female, age: 24, sum: 30 }); // ≈ 1.07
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
   * estimator.estimate({ gender: Gender.Female, age: 25, sum: 25 }); // ≈ 1.07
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
 * Body density of athletes from skinfolds: a four-site equation for women and a seven-site equation for men.
 *
 * ## Equation
 *
 * - Women: `1.096095 − 0.0006952S + 0.0000011S² − 0.0000714 × age`, S = triceps + abdomen + suprailiac + thigh
 * - Men: `1.112 − 0.00043499S + 0.00000055S² − 0.00028826 × age`, S = chest + midaxillary + triceps + subscapular + abdomen + suprailiac + thigh
 *
 * ## Study population
 *
 * Female athletes aged 19 to 29, male athletes aged 18 to 61.
 *
 * ## Limitations
 *
 * The two sexes need **different sums**.
 *
 * ## Source
 *
 * Women: Jackson, Pollock and Ward (1980), *Med Sci Sports Exerc* 12:175–182. Men: Jackson and Pollock (1978), *Br J Nutr* 40:497–504. **Unverified** against both.
 *
 * @example
 * new SkinfoldDensityAthleteEstimator().estimate({ gender: Gender.Male, age: 25, sum: 60 }); // ≈ 1.08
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
   * estimator.estimate({ gender: Gender.Female, age: 22, sum: 70 }); // ≈ 1.05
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
 * Body fat of Black collegiate athletes from three skinfolds (Evans), returned as a decimal.
 *
 * ## Equation
 *
 * - Women: `%fat = 8.997 + 0.2468S − 1.998`
 * - Men: `%fat = 8.997 + 0.2468S − 6.343 − 1.998`
 *
 * S = abdomen + thigh + triceps in mm.
 *
 * ## Study population
 *
 * NCAA athletes aged 18 to 34.
 *
 * ## Limitations
 *
 * Age is not used.
 *
 * ## Compared with alternatives
 *
 * Reads 2 percentage points lower than {@link SkinfoldDensityCollegiateAthleteWhiteEstimator} for the same sum, as the original model's race term.
 *
 * ## Source
 *
 * Evans et al. (2005), *Med Sci Sports Exerc* 37:2006–2011. **Unverified** against the paper.
 *
 * @example
 * new SkinfoldDensityCollegiateAthleteBlackEstimator().estimateFat({ gender: Gender.Male, age: 20, sum: 40 }); // ≈ 0.1053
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
 * Body fat of white collegiate athletes from three skinfolds (Evans), returned as a decimal.
 *
 * ## Equation
 *
 * - Women: `%fat = 8.997 + 0.2468S`
 * - Men: `%fat = 8.997 + 0.2468S − 6.343`
 *
 * S = abdomen + thigh + triceps in mm.
 *
 * ## Study population
 *
 * NCAA athletes aged 18 to 34.
 *
 * ## Limitations
 *
 * Age is not used.
 *
 * ## Source
 *
 * Evans et al. (2005), *Med Sci Sports Exerc* 37:2006–2011. **Unverified** against the paper.
 *
 * @example
 * new SkinfoldDensityCollegiateAthleteWhiteEstimator().estimateFat({ gender: Gender.Female, age: 20, sum: 40 }); // ≈ 0.1887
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
 * Body density from skinfolds, correction of underwater-weighing density to residual volume, and body volume.
 *
 * Create one with sex, age and weight (kg); add a {@link SkinfoldDensityEstimator} if you will use skinfolds.
 *
 * @example
 * const person = new Density(Gender.Male, 30, 75, new SkinfoldDensityWhiteMaleEstimator());
 * person.skinfoldDb(45); // ≈ 1.07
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
   * density.skinfoldDb(70); // ≈ 1.05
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
   * density.skinfoldDb(45); // ≈ 1.07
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
   * Converts a body density measured by weighing at total lung capacity into the equivalent at residual volume.
   *
   * `men: 0.5829 × bd + 0.4059`; `women: 0.4745 × bd + 0.5173`. Useful when a person cannot exhale fully underwater. Standard error 0.0067 g/cc (men) and 0.0061 g/cc (women).
   *
   * Source: Donnelly et al. (1988), {@link https://pubmed.ncbi.nlm.nih.gov/3343920/ | PMID 3343920}. **Unverified** against the paper.
   *
   * @param bd - Density in g/cc measured at total lung capacity.
   * @returns Density in g/cc at residual volume.
   *
   * @example
   * new Density(Gender.Male, 30, 75).dbAtRV(1.03); // ≈ 1.01
   */
  dbAtRV(bd: number): number {
    check.inRange(bd, 0.8, 1.2, 'body density (g/cc)');
    if (this.gender === Gender.Female) {
      return 0.4745 * bd + 0.5173;
    }
    return 0.5829 * bd + 0.4059;
  }

  /**
   * Body volume in liters from underwater weighing, corrected for residual lung volume and gut gas.
   *
   * `volume = (weight − underwater weight) / 1.0 − (rv + gv) / 1000`, taking water density as 1.0 kg/L (a simplification; it is slightly lower in a warm tank). Density is then `weight / volume`.
   *
   * @param uww - Underwater weight in kg.
   * @param rv - Residual lung volume in **mL**.
   * @param gv - Gastrointestinal gas volume in mL, 100 by default.
   * @returns Body volume in liters.
   *
   * @example
   * new Density(Gender.Male, 30, 75).bodyVol(3.5, 1300); // 70.1
   */
  bodyVol(uww: number, rv: number, gv: number = 100): number {
    check.inRange(uww, 0, this.weight, 'underwater weight (kg)');
    check.nonNegative(rv, 'residual volume (mL)');
    check.nonNegative(gv, 'gas volume (mL)');
    // Water density is taken as 1.0 kg/L.
    return (this.weight - uww) / 1.0 - (rv + gv) / 1000;
  }
}