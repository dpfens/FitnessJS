/**
 * Residual lung volume (the air left after breathing out fully) from regression equations, for use in underwater weighing.
 *
 * **Not medical advice:** these are not for diagnosing lung disease.
 *
 * ## Choosing an equation
 *
 * Measured residual volume is much better than any of these. If you must predict, use the equation your protocol names, or {@link GoldmanResidualVolumeEstimator} / {@link BerglundResidualVolumeEstimator} when you want sex-specific values. Feed the result, in mL, to {@link composition.density.Density.bodyVol}.
 *
 * For a man of 30, 1.75 m, 75 kg and 1.9 m² (liters):
 *
 * | Equation | Residual volume |
 * |---|---|
 * | {@link NormalResidualVolumeEstimator} | 1.52 |
 * | {@link OverweightResidualVolumeEstimator} | 0.8493 |
 * | {@link BerglundResidualVolumeEstimator} | 1.46 |
 * | {@link BlackResidualVolumeEstimator} | 1.68 |
 * | {@link BorenResidualVolumeEstimator} | 1.43 |
 * | {@link GoldmanResidualVolumeEstimator} | 1.76 |
 * | {@link OBrienResidualVolumeEstimator} | 1.51 |
 *
 * @module
 */
import * as check from '../../validation.js';
import { Gender } from "../../enums.js";

/**
 * Sex, age, height (m) and weight (kg), the input to most residual volume equations.
 *
 * @example
 * const params: cardiovascular.ResidualVolumeParams = { gender: Gender.Female, age: 40, height: 1.65, weight: 60 };
 * new GoldmanResidualVolumeEstimator().estimate(params); // 1.74
 */
export interface ResidualVolumeParams {
  /** Biological sex, which selects the regression coefficients. */
  gender: Gender;
  /** Age in years. */
  age: number;
  /** Height in meters. */
  height: number;
  /** Body weight in kg. */
  weight: number;
}

/**
 * {@link ResidualVolumeParams} plus body surface area in m², needed by {@link OBrienResidualVolumeEstimator}.
 *
 * Surface area can come from {@link composition.surfaceArea}.
 *
 * @example
 * new OBrienResidualVolumeEstimator().estimate({ gender: Gender.Male, age: 30, height: 1.75, weight: 75, bsa: 1.9 }); // ≈ 1.51
 */
export interface OBrienResidualVolumeParams extends ResidualVolumeParams {
  /** Body surface area in m^2. */
  bsa: number;
}

/**
 * Common shape of the residual volume equations. The type parameter lets an equation ask for extra inputs.
 *
 * @example
 * const equation: cardiovascular.ResidualVolumeEstimator = new BlackResidualVolumeEstimator();
 * equation.estimate({ gender: Gender.Male, age: 30, height: 1.75, weight: 75 }); // ≈ 1.68
 */
export interface ResidualVolumeEstimator<
  T extends ResidualVolumeParams = ResidualVolumeParams
> {
  /**
   * Estimates residual lung volume.
   *
   * @param params - inputs required by the formula
   * @returns residual volume in litres
   *
   * @example
   * const estimator = new cardiovascular.residualVolume.NormalResidualVolumeEstimator();
   * estimator.estimate({ gender: Gender.Female, age: 40, height: 1.75, weight: 75 }); // ≈ 1.79
   */
  estimate(params: T): number;
}

/**
 * Residual volume for normal-weight adults from age and height.
 *
 * ## Equation
 *
 * `0.0275·age + 0.0189·H − 2.6139`. Age in years, height H in cm (pass meters); result in liters.
 *
 * ## Study population
 *
 * Normal-weight adults.
 *
 * ## Limitations
 *
 * A population average; lung disease changes residual volume markedly, so measure it when that matters.
 *
 * ## Source
 *
 * No primary source is recorded for this equation. **Unverified** against the original.
 *
 * @example
 * new NormalResidualVolumeEstimator().estimate({ gender: Gender.Male, age: 30, height: 1.75, weight: 75 }); // ≈ 1.52
 */
export class NormalResidualVolumeEstimator implements ResidualVolumeEstimator {
  /**
   * Estimates residual volume from age and height.
   *
   * @param params - age in years, height in meters
   * @returns residual volume in litres
   *
   * @example
   * const estimator = new cardiovascular.residualVolume.NormalResidualVolumeEstimator();
   * estimator.estimate({ gender: Gender.Male, age: 40, height: 1.75, weight: 75 }); // ≈ 1.79
   */
  estimate({ age, height }: ResidualVolumeParams): number {
    check.age(age);
    check.height(height);
    const heightCm = height * 100;
    return 0.0275 * age + 0.0189 * heightCm - 2.6139;
  }
}

/**
 * Residual volume for overweight adults from age and height.
 *
 * ## Equation
 *
 * `0.0277·age + 0.0138·H − 2.3967`. Age in years, height H in cm (pass meters); result in liters.
 *
 * ## Study population
 *
 * Overweight adults.
 *
 * ## Limitations
 *
 * A population average; lung disease changes residual volume markedly, so measure it when that matters.
 *
 * ## Source
 *
 * No primary source is recorded for this equation. **Unverified** against the original.
 *
 * @example
 * new OverweightResidualVolumeEstimator().estimate({ gender: Gender.Male, age: 30, height: 1.75, weight: 75 }); // 0.8493
 */
export class OverweightResidualVolumeEstimator implements ResidualVolumeEstimator {
  /**
   * Estimates residual volume from age and height.
   *
   * @param params - age in years, height in meters
   * @returns residual volume in litres
   *
   * @example
   * const estimator = new cardiovascular.residualVolume.OverweightResidualVolumeEstimator();
   * estimator.estimate({ gender: Gender.Male, age: 40, height: 1.75, weight: 75 }); // ≈ 1.13
   */
  estimate({ age, height }: ResidualVolumeParams): number {
    check.age(age);
    check.height(height);
    const heightCm = height * 100;
    return 0.0277 * age + 0.0138 * heightCm - 2.3967;
  }
}

/**
 * Residual volume by Berglund, with sex-specific equations.
 *
 * ## Equation
 *
 * Men `0.022·age + 0.0198·H − 0.015·weight − 1.54`; women `0.007·age + 0.0268·H − 3.42`. Age in years, height H in cm (pass meters); result in liters.
 *
 * ## Study population
 *
 * Healthy Scandinavian adults.
 *
 * ## Limitations
 *
 * A population average; lung disease changes residual volume markedly, so measure it when that matters.
 *
 * ## Source
 *
 * Berglund et al. (1963), *Acta Med Scand* 173:185–192. **Unverified** against the original.
 *
 * @example
 * new BerglundResidualVolumeEstimator().estimate({ gender: Gender.Male, age: 30, height: 1.75, weight: 75 }); // 1.46
 */
export class BerglundResidualVolumeEstimator implements ResidualVolumeEstimator {
  /**
   * Estimates residual volume from gender, age, height and weight.
   *
   * @param params - age in years, height in meters, weight in kg
   * @returns residual volume in litres
   *
   * @example
   * const estimator = new cardiovascular.residualVolume.BerglundResidualVolumeEstimator();
   * estimator.estimate({ gender: Gender.Male, age: 40, height: 1.75, weight: 75 }); // 1.68
   */
  estimate({ gender, age, height, weight }: ResidualVolumeParams): number {
    check.gender(gender);
    check.age(age);
    check.height(height);
    check.positive(weight, 'weight (kg)');
    const heightCm = height * 100;
    if (gender === Gender.Female) {
      return 0.007 * age + 0.0268 * heightCm - 3.42;
    }
    return 0.022 * age + 0.0198 * heightCm - 0.015 * weight - 1.54;
  }
}

/**
 * Residual volume by Black, Offord and Hyatt, from age and height only.
 *
 * ## Equation
 *
 * `0.021·age + 0.023·H − 2.978` (standard error 0.46 L). Age in years, height H in cm (pass meters); result in liters.
 *
 * ## Study population
 *
 * Healthy adults; not documented further in this library.
 *
 * ## Limitations
 *
 * A population average; lung disease changes residual volume markedly, so measure it when that matters.
 *
 * ## Source
 *
 * Black, Offord and Hyatt (1974), *Am Rev Respir Dis* 110:282–292. **Unverified** against the original.
 *
 * @example
 * new BlackResidualVolumeEstimator().estimate({ gender: Gender.Male, age: 30, height: 1.75, weight: 75 }); // ≈ 1.68
 */
export class BlackResidualVolumeEstimator implements ResidualVolumeEstimator {
  /**
   * Estimates residual volume from age and height.
   *
   * @param params - age in years, height in meters
   * @returns residual volume in litres
   *
   * @example
   * const estimator = new cardiovascular.residualVolume.BlackResidualVolumeEstimator();
   * estimator.estimate({ gender: Gender.Male, age: 40, height: 1.75, weight: 75 }); // ≈ 1.89
   */
  estimate({ age, height }: ResidualVolumeParams): number {
    check.age(age);
    check.height(height);
    const heightCm = height * 100;
    return 0.021 * age + 0.023 * heightCm - 2.978;
  }
}

/**
 * Residual volume by Boren, Kory and Syner, derived in male veterans.
 *
 * ## Equation
 *
 * `0.0115·age + 0.019·H − 2.24` (standard error 0.53 L). Age in years, height H in cm (pass meters); result in liters.
 *
 * ## Study population
 *
 * Healthy men; do not assume it suits women.
 *
 * ## Limitations
 *
 * A population average; lung disease changes residual volume markedly, so measure it when that matters.
 *
 * ## Source
 *
 * Boren, Kory and Syner (1966), *Am J Med* 41:96–114. **Unverified** against the original.
 *
 * @example
 * new BorenResidualVolumeEstimator().estimate({ gender: Gender.Male, age: 30, height: 1.75, weight: 75 }); // 1.43
 */
export class BorenResidualVolumeEstimator implements ResidualVolumeEstimator {
  /**
   * Estimates residual volume from age and height.
   *
   * @param params - age in years, height in meters
   * @returns residual volume in litres
   *
   * @example
   * const estimator = new cardiovascular.residualVolume.BorenResidualVolumeEstimator();
   * estimator.estimate({ gender: Gender.Male, age: 40, height: 1.75, weight: 75 }); // ≈ 1.54
   */
  estimate({ age, height }: ResidualVolumeParams): number {
    check.age(age);
    check.height(height);
    const heightCm = height * 100;
    return 0.0115 * age + 0.019 * heightCm - 2.24;
  }
}

/**
 * Residual volume by Goldman and Becklake, with sex-specific equations.
 *
 * ## Equation
 *
 * Men `0.017·age + 0.027·H − 3.477`; women `0.009·age + 0.032·H − 3.9`. Age in years, height H in cm (pass meters); result in liters.
 *
 * ## Study population
 *
 * Healthy adults.
 *
 * ## Limitations
 *
 * A population average; lung disease changes residual volume markedly, so measure it when that matters.
 *
 * ## Source
 *
 * Goldman and Becklake (1959), *Am Rev Tuberc* 79:457–467. Some references print the men's constant as −3.447. **Unverified** against the original.
 *
 * @example
 * new GoldmanResidualVolumeEstimator().estimate({ gender: Gender.Male, age: 30, height: 1.75, weight: 75 }); // ≈ 1.76
 */
export class GoldmanResidualVolumeEstimator implements ResidualVolumeEstimator {
  /**
   * Estimates residual volume from gender, age and height.
   *
   * @param params - age in years, height in meters
   * @returns residual volume in litres
   *
   * @example
   * const estimator = new cardiovascular.residualVolume.GoldmanResidualVolumeEstimator();
   * estimator.estimate({ gender: Gender.Male, age: 40, height: 1.75, weight: 75 }); // ≈ 1.93
   */
  estimate({ gender, age, height }: ResidualVolumeParams): number {
    check.gender(gender);
    check.age(age);
    check.height(height);
    const heightCm = height * 100;
    if (gender === Gender.Female) {
      return 0.009 * age + 0.032 * heightCm - 3.9;
    }
    return 0.017 * age + 0.027 * heightCm - 3.477;
  }
}

/**
 * Residual volume by O'Brien and Drizd, which also uses body surface area.
 *
 * ## Equation
 *
 * `0.030·age + 0.0387·H − 0.73·BSA − 4.78` (standard error 0.49 L). Age in years, height H in cm (pass meters); result in liters.
 *
 * ## Study population
 *
 * US adults in a national survey.
 *
 * ## Limitations
 *
 * A population average; lung disease changes residual volume markedly, so measure it when that matters.
 *
 * ## Source
 *
 * O'Brien and Drizd (1983), *Am Rev Respir Dis* 128:949–952. **Unverified** against the original.
 *
 * @example
 * new OBrienResidualVolumeEstimator().estimate({ gender: Gender.Male, age: 30, height: 1.75, weight: 75, bsa: 1.9 }); // ≈ 1.51
 */
export class OBrienResidualVolumeEstimator
  implements ResidualVolumeEstimator<OBrienResidualVolumeParams>
{
  /**
   * Estimates residual volume from age, height and body surface area.
   *
   * @param params - age in years, height in meters, bsa in m^2
   * @returns residual volume in litres
   *
   * @example
   * const estimator = new cardiovascular.residualVolume.OBrienResidualVolumeEstimator();
   * estimator.estimate({ gender: Gender.Male, age: 40, height: 1.75, weight: 75, bsa: 1.9 }); // ≈ 1.81
   */
  estimate({ age, height, bsa }: OBrienResidualVolumeParams): number {
    check.age(age);
    check.height(height);
    check.positive(bsa, 'bsa (m^2)');
    const heightCm = height * 100;
    return 0.03 * age + 0.0387 * heightCm - 0.73 * bsa - 4.78;
  }
}

/**
 * Holds one person's measurements and applies a residual volume equation, which can be swapped.
 *
 * @example
 * const person = new ResidualVolume(new BorenResidualVolumeEstimator(), { gender: Gender.Male, age: 30, height: 1.75, weight: 75 });
 * person.estimate(); // 1.43
 */
export class ResidualVolume<T extends ResidualVolumeParams = ResidualVolumeParams> {
  private strategy: ResidualVolumeEstimator<T>;
  private params: T;

  /**
   * @param strategy - regression formula to apply
   * @param params - inputs passed to the strategy
   *
   * @example
   * const rv = new cardiovascular.residualVolume.ResidualVolume(
   *   new cardiovascular.residualVolume.NormalResidualVolumeEstimator(),
   *   { gender: Gender.Male, age: 40, height: 1.75, weight: 75 },
   * );
   */
  constructor(strategy: ResidualVolumeEstimator<T>, params: T) {
    this.strategy = strategy;
    this.params = params;
  }

  /**
   * Replaces the regression formula.
   *
   * @param strategy - formula to use from now on
   *
   * @example
   * const rv = new cardiovascular.residualVolume.ResidualVolume(
   *   new cardiovascular.residualVolume.NormalResidualVolumeEstimator(),
   *   { gender: Gender.Male, age: 40, height: 1.75, weight: 75 },
   * );
   * rv.setStrategy(new cardiovascular.residualVolume.GoldmanResidualVolumeEstimator());
   * rv.estimate(); // ≈ 1.93
   */
  setStrategy(strategy: ResidualVolumeEstimator<T>): void {
    this.strategy = strategy;
  }

  /**
   * Estimates residual volume with the current strategy.
   *
   * @returns residual volume in litres
   *
   * @example
   * const rv = new cardiovascular.residualVolume.ResidualVolume(
   *   new cardiovascular.residualVolume.NormalResidualVolumeEstimator(),
   *   { gender: Gender.Male, age: 40, height: 1.75, weight: 75 },
   * );
   * rv.estimate(); // ≈ 1.79
   */
  estimate(): number {
    return this.strategy.estimate(this.params);
  }
}