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
   */
  estimate(params: T): number;
}

/** Normal-weight population regression */
export class NormalResidualVolumeEstimator implements ResidualVolumeEstimator {
  /**
   * Estimates residual volume from age and height.
   *
   * @param params - age in years, height in meters
   * @returns residual volume in litres
   */
  estimate({ age, height }: ResidualVolumeParams): number {
    check.age(age);
    check.height(height);
    const heightCm = height * 100;
    return 0.0275 * age + 0.0189 * heightCm - 2.6139;
  }
}

/** Overweight population regression */
export class OverweightResidualVolumeEstimator implements ResidualVolumeEstimator {
  /**
   * Estimates residual volume from age and height.
   *
   * @param params - age in years, height in meters
   * @returns residual volume in litres
   */
  estimate({ age, height }: ResidualVolumeParams): number {
    check.age(age);
    check.height(height);
    const heightCm = height * 100;
    return 0.0277 * age + 0.0138 * heightCm - 2.3967;
  }
}

/** Berglund regression */
export class BerglundResidualVolumeEstimator implements ResidualVolumeEstimator {
  /**
   * Estimates residual volume from gender, age, height and weight.
   *
   * @param params - age in years, height in meters, weight in kg
   * @returns residual volume in litres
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

/** Black regression */
export class BlackResidualVolumeEstimator implements ResidualVolumeEstimator {
  /**
   * Estimates residual volume from age and height.
   *
   * @param params - age in years, height in meters
   * @returns residual volume in litres
   */
  estimate({ age, height }: ResidualVolumeParams): number {
    check.age(age);
    check.height(height);
    const heightCm = height * 100;
    return 0.021 * age + 0.023 * heightCm - 2.978;
  }
}

/** Boren regression */
export class BorenResidualVolumeEstimator implements ResidualVolumeEstimator {
  /**
   * Estimates residual volume from age and height.
   *
   * @param params - age in years, height in meters
   * @returns residual volume in litres
   */
  estimate({ age, height }: ResidualVolumeParams): number {
    check.age(age);
    check.height(height);
    const heightCm = height * 100;
    return 0.0115 * age + 0.019 * heightCm - 2.24;
  }
}

/** Goldman regression */
export class GoldmanResidualVolumeEstimator implements ResidualVolumeEstimator {
  /**
   * Estimates residual volume from gender, age and height.
   *
   * @param params - age in years, height in meters
   * @returns residual volume in litres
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

/** O'Brien regression (requires body surface area) */
export class OBrienResidualVolumeEstimator
  implements ResidualVolumeEstimator<OBrienResidualVolumeParams>
{
  /**
   * Estimates residual volume from age, height and body surface area.
   *
   * @param params - age in years, height in meters, bsa in m^2
   * @returns residual volume in litres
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
 */
export class ResidualVolume<T extends ResidualVolumeParams = ResidualVolumeParams> {
  private strategy: ResidualVolumeEstimator<T>;
  private params: T;

  /**
   * @param strategy - regression formula to apply
   * @param params - inputs passed to the strategy
   */
  constructor(strategy: ResidualVolumeEstimator<T>, params: T) {
    this.strategy = strategy;
    this.params = params;
  }

  /**
   * Replaces the regression formula.
   *
   * @param strategy - formula to use from now on
   */
  setStrategy(strategy: ResidualVolumeEstimator<T>): void {
    this.strategy = strategy;
  }

  /**
   * Estimates residual volume with the current strategy.
   *
   * @returns residual volume in litres
   */
  estimate(): number {
    return this.strategy.estimate(this.params);
  }
}