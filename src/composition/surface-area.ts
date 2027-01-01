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

/** Boyd formula */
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

/** Costeff formula */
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

/** DuBois & DuBois formula */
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

/** Fujimoto formula */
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

/** Gehan & George formula */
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

/** Haycock formula */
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

/** Mosteller formula */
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

/** Schlich formula (gender-dependent) */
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

/** Shuter & Aslani formula */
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

/** Takahira formula */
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