/**
 * Body surface area (BSA) in m^2.
 *
 * @module
 */
import * as check from '../validation.js';
import { Gender } from "../enums.js";

/** Inputs for body surface area formulas. */
export interface SurfaceAreaParams {
  /** Biological sex, which selects the regression coefficients. */
  gender: Gender;
  /** Height in meters. */
  height: number;
  /** Body weight in kg. */
  weight: number;
}

/**
 * Strategy interface for body surface area calculation algorithms.
 */
export interface SurfaceAreaEstimator {
  /**
   * Calculates body surface area.
   *
   * @param params - gender, height in meters, weight in kg
   * @returns surface area in m^2
   */
  calculate(params: SurfaceAreaParams): number;
}

/**
 * Boyd formula
 *
 * @see Boyd (1935), The Growth of the Surface Area of the Human Body.
 */
export class BoydStrategy implements SurfaceAreaEstimator {
  /**
   * Calculates body surface area with the Boyd formula.
   *
   * @param params - height in meters, weight in kg
   * @returns surface area in m^2
   */
  calculate({ height, weight }: SurfaceAreaParams): number {
    check.height(height);
    check.positive(weight, 'weight (kg)');
    const heightCm = height * 100;
    return (
      0.0333 *
      Math.pow(weight, 0.6157 - 0.0188 * Math.log10(weight)) *
      Math.pow(heightCm, 0.3)
    );
  }
}

/**
 * Costeff formula
 *
 * @remarks
 * Weight only; validated for children.
 * @see Costeff (1966), Arch Dis Child 41(220):681-683.
 */
export class CosteffStrategy implements SurfaceAreaEstimator {
  /**
   * Calculates body surface area with the Costeff formula.
   *
   * @param params - weight in kg
   * @returns surface area in m^2
   */
  calculate({ weight }: SurfaceAreaParams): number {
    check.positive(weight, 'weight (kg)');
    return (4 * weight + 7) / (90 + weight);
  }
}

/**
 * DuBois & DuBois formula
 *
 * @remarks
 * Performs similarly in obese and non-obese people.
 * @see DuBois and DuBois (1916), Arch Intern Med 17:863-871.
 */
export class DuboisStrategy implements SurfaceAreaEstimator {
  /**
   * Calculates body surface area with the DuBois & DuBois formula.
   *
   * @param params - height in meters, weight in kg
   * @returns surface area in m^2
   */
  calculate({ height, weight }: SurfaceAreaParams): number {
    check.height(height);
    check.positive(weight, 'weight (kg)');
    const heightCm = height * 100;
    return 0.007184 * Math.pow(weight, 0.425) * Math.pow(heightCm, 0.725);
  }
}

/**
 * Fujimoto formula
 *
 * @remarks
 * Derived from Japanese subjects.
 * @see Fujimoto et al. (1968), Nippon Eiseigaku Zasshi 5:443-450.
 */
export class FujimotoStrategy implements SurfaceAreaEstimator {
  /**
   * Calculates body surface area with the Fujimoto formula.
   *
   * @param params - height in meters, weight in kg
   * @returns surface area in m^2
   */
  calculate({ height, weight }: SurfaceAreaParams): number {
    check.height(height);
    check.positive(weight, 'weight (kg)');
    const heightCm = height * 100;
    return 0.008883 * Math.pow(weight, 0.444) * Math.pow(heightCm, 0.663);
  }
}

/**
 * Gehan & George formula
 *
 * @see Gehan and George (1970), Cancer Chemother Rep 54:225-235.
 */
export class GehanGeorgeStrategy implements SurfaceAreaEstimator {
  /**
   * Calculates body surface area with the Gehan & George formula.
   *
   * @param params - height in meters, weight in kg
   * @returns surface area in m^2
   */
  calculate({ height, weight }: SurfaceAreaParams): number {
    check.height(height);
    check.positive(weight, 'weight (kg)');
    const heightCm = height * 100;
    return 0.0235 * Math.pow(weight, 0.51456) * Math.pow(heightCm, 0.42246);
  }
}

/**
 * Haycock formula
 *
 * @remarks
 * Validated in infants, children and adults.
 * @see Haycock et al. (1978), J Pediatr 93(1):62-66.
 */
export class HaycockStrategy implements SurfaceAreaEstimator {
  /**
   * Calculates body surface area with the Haycock formula.
   *
   * @param params - height in meters, weight in kg
   * @returns surface area in m^2
   */
  calculate({ height, weight }: SurfaceAreaParams): number {
    check.height(height);
    check.positive(weight, 'weight (kg)');
    const heightCm = height * 100;
    return 0.024265 * Math.pow(weight, 0.5378) * Math.pow(heightCm, 0.3964);
  }
}

/**
 * Mosteller formula
 *
 * @see Mosteller (1987), N Engl J Med 317(17):1098.
 */
export class MostellerStrategy implements SurfaceAreaEstimator {
  /**
   * Calculates body surface area with the Mosteller formula.
   *
   * @param params - height in meters, weight in kg
   * @returns surface area in m^2
   */
  calculate({ height, weight }: SurfaceAreaParams): number {
    check.height(height);
    check.positive(weight, 'weight (kg)');
    return Math.sqrt(weight * height) / 6;
  }
}

/**
 * Schlich formula (gender-dependent)
 *
 * @see Schlich et al. (2010), Ernährungs Umschau 57:178-183.
 */
export class SchlichStrategy implements SurfaceAreaEstimator {
  /**
   * Calculates body surface area with the Schlich formula.
   *
   * @param params - gender, height in meters, weight in kg
   * @returns surface area in m^2
   */
  calculate({ gender, height, weight }: SurfaceAreaParams): number {
    check.gender(gender);
    check.height(height);
    check.positive(weight, 'weight (kg)');
    const heightCm = height * 100;
    if (gender === Gender.Female) {
      return 0.000975482 * Math.pow(weight, 0.46) * Math.pow(heightCm, 1.08);
    }
    return 0.000579479 * Math.pow(weight, 0.38) * Math.pow(heightCm, 1.24);
  }
}

/**
 * Shuter & Aslani formula
 *
 * @see Shuter and Aslani (2000), Eur J Appl Physiol 82(3):250-254. {@link https://doi.org/10.1007/s004210050679 | doi:10.1007/s004210050679}
 */
export class ShuterAslaniStrategy implements SurfaceAreaEstimator {
  /**
   * Calculates body surface area with the Shuter & Aslani formula.
   *
   * @param params - height in meters, weight in kg
   * @returns surface area in m^2
   */
  calculate({ height, weight }: SurfaceAreaParams): number {
    check.height(height);
    check.positive(weight, 'weight (kg)');
    const heightCm = height * 100;
    return 0.00949 * Math.pow(weight, 0.441) * Math.pow(heightCm, 0.655);
  }
}

/**
 * Takahira formula
 *
 * @see Fujimoto et al. (1968), Nippon Eiseigaku Zasshi 5:443-450.
 */
export class TakahiraStrategy implements SurfaceAreaEstimator {
  /**
   * Calculates body surface area with the Takahira formula.
   *
   * @param params - height in meters, weight in kg
   * @returns surface area in m^2
   */
  calculate({ height, weight }: SurfaceAreaParams): number {
    check.height(height);
    check.positive(weight, 'weight (kg)');
    const heightCm = height * 100;
    return 0.007241 * Math.pow(weight, 0.425) * Math.pow(heightCm, 0.725);
  }
}

/**
 * Context class for body surface area calculations.
 * Delegates the actual computation to a pluggable SurfaceAreaEstimator.
 */
export class SurfaceArea {
  private strategy: SurfaceAreaEstimator;
  private params: SurfaceAreaParams;

  /**
   * @param strategy - surface area formula to apply
   * @param gender - biological sex
   * @param height - height in meters
   * @param weight - weight in kg
   */
  constructor(
    strategy: SurfaceAreaEstimator,
    gender: Gender,
    height: number,
    weight: number
  ) {
    this.strategy = strategy;
    this.params = { gender, height, weight };
  }

  /**
   * Swap the algorithm used for calculation at runtime.
   */
  setStrategy(strategy: SurfaceAreaEstimator): void {
    this.strategy = strategy;
  }

  /**
   * @returns {Number} surface area in meters^2, using the current strategy
   */
  calculate(): number {
    return this.strategy.calculate(this.params);
  }
}