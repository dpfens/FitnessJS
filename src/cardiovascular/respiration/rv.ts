/**
 * Residual lung volume: the air left in the lungs after breathing out fully.
 *
 * @module
 */
import * as check from '../../validation.js';
import { Gender } from "../../enums.js";

/** Inputs for residual volume formulas. */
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

/** Params required by strategies that also need body surface area (e.g. O'Brien) */
export interface OBrienResidualVolumeParams extends ResidualVolumeParams {
  /** Body surface area in m^2. */
  bsa: number;
}

/**
 * Strategy interface for residual volume estimation formulas.
 * Generic so strategies with extra param requirements (e.g. O'Brien's bsa)
 * can extend ResidualVolumeParams without polluting the base interface.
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
   * estimator.estimate({ gender: Gender.Female, age: 40, height: 1.75, weight: 75 }); // ≈ 1.7936 (litres)
   */
  estimate(params: T): number;
}

/**
 * Normal-weight population regression
 *
 * @example
 * const estimator = new cardiovascular.residualVolume.NormalResidualVolumeEstimator();
 * estimator.estimate({ gender: Gender.Male, age: 40, height: 1.75, weight: 75 }); // ≈ 1.7936 (litres)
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
   * estimator.estimate({ gender: Gender.Male, age: 40, height: 1.75, weight: 75 }); // ≈ 1.7936 (litres)
   */
  estimate({ age, height }: ResidualVolumeParams): number {
    check.age(age);
    check.height(height);
    const heightCm = height * 100;
    return 0.0275 * age + 0.0189 * heightCm - 2.6139;
  }
}

/**
 * Overweight population regression
 *
 * @example
 * const estimator = new cardiovascular.residualVolume.OverweightResidualVolumeEstimator();
 * estimator.estimate({ gender: Gender.Male, age: 40, height: 1.75, weight: 75 }); // ≈ 1.1263 (litres)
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
   * estimator.estimate({ gender: Gender.Male, age: 40, height: 1.75, weight: 75 }); // ≈ 1.1263 (litres)
   */
  estimate({ age, height }: ResidualVolumeParams): number {
    check.age(age);
    check.height(height);
    const heightCm = height * 100;
    return 0.0277 * age + 0.0138 * heightCm - 2.3967;
  }
}

/**
 * Berglund regression
 *
 * @remarks
 * Age in years, height in meters; result in litres. Weight in kg.
 * @see Berglund et al. (1963), Acta Medica Scandinavica 173:185-192.
 *
 * @example
 * const estimator = new cardiovascular.residualVolume.BerglundResidualVolumeEstimator();
 * estimator.estimate({ gender: Gender.Male, age: 40, height: 1.75, weight: 75 }); // ≈ 1.68 (litres)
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
   * estimator.estimate({ gender: Gender.Male, age: 40, height: 1.75, weight: 75 }); // ≈ 1.68 (litres)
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
 * Black regression
 *
 * @remarks
 * Age in years, height in meters; result in litres. Standard error of estimate 0.46 L.
 * @see Black, Offord and Hyatt (1974), Am Rev Respir Dis 110:282-292.
 *
 * @example
 * const estimator = new cardiovascular.residualVolume.BlackResidualVolumeEstimator();
 * estimator.estimate({ gender: Gender.Male, age: 40, height: 1.75, weight: 75 }); // ≈ 1.887 (litres)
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
   * estimator.estimate({ gender: Gender.Male, age: 40, height: 1.75, weight: 75 }); // ≈ 1.887 (litres)
   */
  estimate({ age, height }: ResidualVolumeParams): number {
    check.age(age);
    check.height(height);
    const heightCm = height * 100;
    return 0.021 * age + 0.023 * heightCm - 2.978;
  }
}

/**
 * Boren regression
 *
 * @remarks
 * Age in years, height in meters; result in litres. Standard error of estimate 0.53 L.
 * @see Boren, Kory and Syner (1966), Am J Med 41:96-114.
 *
 * @example
 * const estimator = new cardiovascular.residualVolume.BorenResidualVolumeEstimator();
 * estimator.estimate({ gender: Gender.Male, age: 40, height: 1.75, weight: 75 }); // ≈ 1.545 (litres)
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
   * estimator.estimate({ gender: Gender.Male, age: 40, height: 1.75, weight: 75 }); // ≈ 1.545 (litres)
   */
  estimate({ age, height }: ResidualVolumeParams): number {
    check.age(age);
    check.height(height);
    const heightCm = height * 100;
    return 0.0115 * age + 0.019 * heightCm - 2.24;
  }
}

/**
 * Goldman regression
 *
 * @remarks
 * Age in years, height in meters; result in litres.
 * @see Goldman and Becklake (1959), Am Rev Tuberc 79:457-467.
 *
 * @example
 * const estimator = new cardiovascular.residualVolume.GoldmanResidualVolumeEstimator();
 * estimator.estimate({ gender: Gender.Male, age: 40, height: 1.75, weight: 75 }); // ≈ 1.928 (litres)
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
   * estimator.estimate({ gender: Gender.Male, age: 40, height: 1.75, weight: 75 }); // ≈ 1.928 (litres)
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
 * O'Brien regression (requires body surface area)
 *
 * @remarks
 * Age in years, height in meters; result in litres. Body surface area in m^2. Standard error of estimate 0.49 L.
 * @see O'Brien and Drizd (1983), Am Rev Respir Dis 128:949-952.
 *
 * @example
 * const estimator = new cardiovascular.residualVolume.OBrienResidualVolumeEstimator();
 * estimator.estimate({ gender: Gender.Male, age: 40, height: 1.75, weight: 75, bsa: 1.9 }); // ≈ 1.8055 (litres)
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
   * estimator.estimate({ gender: Gender.Male, age: 40, height: 1.75, weight: 75, bsa: 1.9 }); // ≈ 1.8055 (litres)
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
 * estimates residual lung volume using a pluggable regression strategy
 *
 * @example
 * const rv = new cardiovascular.residualVolume.ResidualVolume(
 *   new cardiovascular.residualVolume.NormalResidualVolumeEstimator(),
 *   { gender: Gender.Male, age: 40, height: 1.75, weight: 75 },
 * );
 * rv.estimate(); // ≈ 1.7936 (litres)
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
   * rv.estimate(); // ≈ 1.928 (litres)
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
   * rv.estimate(); // ≈ 1.7936 (litres)
   */
  estimate(): number {
    return this.strategy.estimate(this.params);
  }
}